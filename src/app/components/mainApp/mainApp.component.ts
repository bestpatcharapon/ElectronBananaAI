import { Component, OnInit } from '@angular/core';
import { MyDataService } from '../../providers/my_data.service';
import { Workarray } from '../../model/workarray';
import { TimeEntry } from '../../model/timeentry';
import { Task } from '../../model/task';
import { RouteActiveService } from '../../route-active.service';
import * as moment from 'moment';
import storage from 'electron-json-storage';
import uuidv4 from 'uuid/v4';
import { NgbDatepickerConfig, NgbCalendar, NgbDate, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
const { remote } = require( "electron" );

const os = require('os');
const syncTime = 300; // second

@Component({
  selector: 'app-home',
  templateUrl: './mainApp.component.html',
  styleUrls: ['./mainApp.component.scss'],
  providers: [ MyDataService, NgbDatepickerConfig ]
})

export class MainAppComponent implements OnInit {
  private count;
  private sumToday;
  private sumYesterday;

  model: NgbDateStruct;
  currDate;
  yesterdayDate;
  displayDate_day;
  displayDate_th;
  displaySumToday;
  displaySumYesterday;
  displayYesterday_day;
  displayYesterday_th;
  isStartTracking: boolean;
  isShare: boolean;
  isEditTask;
  isToday: boolean;
  projectArray: any;
  showNextButton: boolean;
  hiddenYesterday: boolean;
  showCalendar: boolean;
  showAlertToDelete: boolean;
  workarray: Workarray[];
  timeEntryArray: TimeEntry[];
  todayArray: Workarray[];
  yesterdayArray: Workarray[];
  selectProject: any;
  deleteTaskId;

  constructor(private myDataService: MyDataService, private routeActiveService: RouteActiveService,
    config: NgbDatepickerConfig, calendar: NgbCalendar) {
    this.routeActiveService.routeActived.subscribe(route => {
      this.isEditTask = [false, null];
      if (route === 'isStartTrackingPage') {
        this.isStartTracking = true;
      } else if (route === 'Share') {
        this.isShare = true;
      } else {
        this.isStartTracking = false;
        this.isShare = false;
      }
    });

    this.routeActiveService.userProject.subscribe(resp => {
      this.projectArray = this.routeActiveService.userProject.value;
    });

    this.routeActiveService.currentDate.subscribe(resp => {
      if (this.routeActiveService.currentDate.value) {
        this.currDate = this.routeActiveService.currentDate.value;
        this.displayDate_th = this.currDate.format('DD MMMM YYYY');
        this.checkDate(this.currDate);
        this.taskInToday();
      }
    });

    const maxDay = +moment(new Date()).format('D');
    const maxMonth = +moment(new Date()).format('M');
    const maxYear = +moment(new Date()).format('YYYY');
    config.minDate = {year: 1900, month: 1, day: 1};
    config.maxDate = {year: maxYear, month: maxMonth, day: maxDay};
    config.outsideDays = 'hidden';

    this.routeActiveService.idleTimeChoice.subscribe(choice => { 
      if (choice === 'delete') {
        this.manageIdleTime(remote.getGlobal('countIdleTime'));
      }
    });
  }

  ngOnInit() {
    this.currDate = moment(new Date());
    this.model = {year: +this.currDate.format('YYYY'), month: +this.currDate.format('M'), day: +this.currDate.format('D')};
    this.workarray = [];
    this.timeEntryArray = [];
    this.todayArray = [];
    this.yesterdayArray = [];
    this.getProjectToDisplay();
    this.hiddenYesterday = true;
    this.showNextButton = false;
    this.showCalendar = false;
    this.isToday = true;
    this.showAlertToDelete = false;
    this.activeTimer();
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    this.displayDate_day = 'Today';
    this.selectProject = null;
  }

  fillterTaskToSync() {
    const month_check = moment().add(-1, 'months').format('YYYYMMDD');
    const task: Task[] = [];
    const timeEntry: TimeEntry[] = [];

    storage.getAll((error, data) => {
      const keys = Object.keys(data);
      keys.forEach(key => {
        if (data[key].category_id && moment(data[key].count_date).isAfter(month_check)) {
          const createTask = new Task();
          createTask.id = data[key].id;
          createTask.name = data[key].name;
          createTask.user_id = data[key].user_id;
          createTask.category_id = data[key].category_id;
          createTask.count_date = data[key].count_date;
          createTask.duration_in_minutes = data[key].duration_in_minutes; // second
          task.push(createTask);
        } else if (data[key].started_at && data[key].stopped_at) {
          const createTimeEntry = new TimeEntry();
          createTimeEntry.id = data[key].id;
          createTimeEntry.started_at = data[key].started_at;
          createTimeEntry.stopped_at = data[key].stopped_at;
          createTimeEntry.task_id = data[key].task_id;
          createTimeEntry.machine_name = data[key].machine_name;
          timeEntry.push(createTimeEntry);
        }
      });
      this.filterTimeEntryToSync(task, timeEntry);
    });
  }

  filterTimeEntryToSync(task, timeEntryArr) {
    const token = this.routeActiveService.userToken.value;
    const timeEntry: TimeEntry[] = [];

    timeEntryArr.forEach( (index) => {
      const checkTimeEntry = task.find(t => t.id === index.task_id);
      if (checkTimeEntry) {
        const createTimeEntry = new TimeEntry();
        createTimeEntry.id = index.id;
        createTimeEntry.started_at = index.started_at;
        createTimeEntry.stopped_at = index.stopped_at;
        createTimeEntry.task_id = index.task_id;
        createTimeEntry.machine_name = index.machine_name;
        timeEntry.push(createTimeEntry);
      }
    });

    this.myDataService.syncTaskToPastel(token, task, timeEntry).subscribe(resp => {
      this.saveSyncToStorage(resp);
    });
  }

  saveSyncToStorage(resp) {
    resp.forEach( (index) => {
      // set Task
      const day = moment(index.count_date).format('YYYYMMDD');
      storage.setSync(index.id, { id: index.id, name: index.name, user_id: index.user_id,
        category_id: index.category_id, count_date: day, duration_in_minutes: index.duration_in_minutes});
      // set Time Entry
      index.time_entries.forEach( (time_entry) => {
        storage.setSync(time_entry.id , { id: time_entry.id, started_at: time_entry.started_at, stopped_at: time_entry.stopped_at,
          task_id: time_entry.task_id, machine_name: time_entry.machine_name});
      });
    });
    this.getSyncToDisplay();
  }

  getSyncToDisplay() {
    const saveTask = this.workarray.find(it => it.active);
    this.workarray = [];
    this.timeEntryArray = [];
    storage.getAll((error, data) => {
      const keys = Object.keys(data);
      keys.forEach(key => {
        if (data[key].category_id) {
          this.pushToWorkArray(data[key], false);
        } else if (data[key].started_at) {
          this.pushToTimeEntryArray(data[key]);
        }
      });
      this.setActiveToSyncDisplay(saveTask);
    });
  }

  setActiveToSyncDisplay(saveTask) {
    if (saveTask) {
      this.workarray.filter(it => it.id === saveTask.id)
        .map(it => {
          it.active = true;
          it.time = saveTask.time;
          it.displayTime = `${this.calculateSecondToHours(it.time)}`;
      });
    }
    this.displayTask();
  }

  finishStartTimeTracking(taskId, timeEntryId, selected) {
    this.selectProject = selected;
    if (this.selectProject[2]) {
      this.workarray.forEach( (task, index) => {
        if (taskId === task.id) {
          this.workarray.splice(index, 1);
        }
      });
      storage.get(taskId, (error, data) => {
        this.pushToWorkArray(data, false);
        this.displayTask();
      });
    } else if (timeEntryId) {
      const saveTask = this.workarray.find(it => it.active);
      if (saveTask) { this.saveDataToStorage(saveTask); }

      this.workarray.map((it) => {
        it.active = false;
      });

      storage.get(taskId, (error, data) => {
        this.pushToWorkArray(data, true);
      });

      storage.get(timeEntryId, (error, data) => {
        this.pushToTimeEntryArray(data);
      });

      this.displayTask();
      this.routeActiveService.changeTrackingStatus(true);
    } else {
      if (taskId) {
        storage.get(taskId, (error, data) => {
          this.pushToWorkArray(data, false);
          this.displayTask();
        });
      }
    }
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    this.checkDate(this.currDate);
    this.isEditTask = [false, null];
    this.showCalendar = false;
  }

  toStartTrackingTimePage() {
    this.routeActiveService.changeRoute('isStartTrackingPage');
  }

  toEditTask(taskId) {
    this.routeActiveService.changeRoute('isStartTrackingPage');
    this.isEditTask = [true, taskId.id];
  }

  onDateSelection(date) {
    const today = moment(new Date());
    this.currDate.set({'year': date.year, 'month': date.month - 1, 'date': date.day});
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    this.checkDate(this.currDate);
    this.displayTask();
    this.showCalendar = false;
  }

  checkDate(date) {
    this.model = {year: +date.format('YYYY'), month: +date.format('M'), day: +date.format('D')};
    const today = moment(new Date());
    if (moment(date).isBefore(today, 'day')) {
      this.displayDate_day = date.format('dddd');
      this.showNextButton = true;
      this.isToday = false;
    } else if (moment(date).isSame(today, 'day')) {
      this.taskInYesterday();
      this.displayDate_day = 'Today';
      this.showNextButton = false;
      this.isToday = true;
    } else {
      this.displayDate_day = date.format('dddd');
      this.showNextButton = false;
      this.isToday = false;
    }
  }

  getProjectToDisplay() {
    storage.getAll((error, data) => {
      const keys = Object.keys(data);
      keys.forEach(key => {
        if (data[key].category_id) {
          this.pushToWorkArray(data[key], false);
        } else if (data[key].started_at) {
          this.pushToTimeEntryArray(data[key]);
        }
      });
      this.displayTask();
    });
  }

  displayTask() {
    this.taskInToday();
    this.taskInYesterday();
  }

  taskInToday() {
    this.todayArray = [];
    this.sumToday = 0;
    if (!this.workarray) { this.workarray = []; }
    this.sumToday = this.workarray.filter(it =>
      it.date === this.currDate.format('YYYYMMDD'))
      .reduce((x, y) => { return x += y.time; }, 0);
    this.displaySumToday = this.calculateSecondToHours(this.sumToday);
    this.todayArray = this.workarray.filter(it => it.date === this.currDate.format('YYYYMMDD') && it.active === false);
  }

  taskInYesterday() {
    let currDate = moment(new Date());
    currDate = moment(currDate.add(-1, 'days'));
    this.sumYesterday = 0;
    this.hiddenYesterday = true;
    this.yesterdayDate = currDate.format('YYYYMMDD');
    this.displayYesterday_day = currDate.format('dddd');
    this.displayYesterday_th = currDate.format('DD MMMM YYYY');
    if (!this.workarray) { this.workarray = []; }
    this.yesterdayArray = this.workarray.filter(it => it.date === currDate.format('YYYYMMDD') && it.active === false);
    this.yesterdayArray.map(it => {
      this.sumYesterday += +it.time;
    });
    this.displaySumYesterday = this.calculateSecondToHours(this.sumYesterday);
  }

  calculateMinuteToHours(time) {
    if (!time) { time = 0; }
    return ((time * 60) / 3600).toFixed(2);
  }

  calculateSecondToHours(second) {
    if (!second) { second = 0; }
    return (second / 3600).toFixed(2);
  }

  calculateTimeToMinute(time) {
    if (!time) { time = 0; }
    return time / 60;
  }

  saveDataToStorage(taskData) {
    storage.setSync(taskData.id, { id: taskData.id, name: taskData.task, user_id: taskData.userId,
      category_id: taskData.categoryId, count_date: taskData.date, duration_in_minutes: this.calculateTimeToMinute(taskData.time)});

    const saveTimeEntry = this.timeEntryArray.find(it => it.task_id === taskData.id && it.stopped_at === null);
    if (saveTimeEntry) {
      const stoppedAt = moment.utc().format();
      storage.setSync(saveTimeEntry.id, { id: saveTimeEntry.id, started_at: saveTimeEntry.started_at, stopped_at: stoppedAt,
        task_id: saveTimeEntry.task_id, machine_name: saveTimeEntry.machine_name});
      saveTimeEntry.stopped_at = stoppedAt;
    }
  }

  getProjectFromCategory(categoryId) {
    for (const project of this.projectArray) {
      for (const category of project.catagories) {
        if (+categoryId === +category.id) {
          return project.name;
        }
      }
    }
  }

  createNewTimeEntry(myData) {
    const timeEntrieId = uuidv4();
    const startedAt = moment.utc().format();
    const createTimeEntry = new TimeEntry();
    createTimeEntry.id = timeEntrieId;
    createTimeEntry.started_at = startedAt;
    createTimeEntry.stopped_at = null;
    createTimeEntry.task_id = myData.id;
    createTimeEntry.machine_name = os.hostname();
    this.timeEntryArray.push(createTimeEntry);

    storage.setSync(timeEntrieId, { id: timeEntrieId, started_at: startedAt, stopped_at: null,
      task_id: myData.id, machine_name: os.hostname()});
  }

  pushToWorkArray(data, active: boolean) {
    const createWorkArray = new Workarray();
    createWorkArray.id = data.id;
    createWorkArray.userId = data.user_id;
    createWorkArray.categoryId = data.category_id;
    createWorkArray.project = this.getProjectFromCategory(data.category_id);
    createWorkArray.task = data.name;
    createWorkArray.active = active;
    createWorkArray.date = data.count_date;
    createWorkArray.time = data.duration_in_minutes * 60; // second
    createWorkArray.displayTime = this.calculateMinuteToHours(data.duration_in_minutes);
    this.workarray.push(createWorkArray);
  }

  pushToTimeEntryArray(data) {
    const createTimeEntry = new TimeEntry();
    createTimeEntry.id = data.id;
    createTimeEntry.started_at = data.started_at;
    createTimeEntry.stopped_at = data.stopped_at;
    createTimeEntry.task_id = data.task_id;
    createTimeEntry.machine_name = data.machine_name;
    this.timeEntryArray.push(createTimeEntry);
  }

  alertDeleteTask(taskId) {
    this.showAlertToDelete = true;
    this.deleteTaskId = taskId;
  }

  deleteTaskAndTimeEntry() {
    storage.remove(this.deleteTaskId);
    this.workarray.forEach( (task, index) => {
      if (this.deleteTaskId === task.id) {
        this.workarray.splice(index, 1);
      }
    });

    this.timeEntryArray.forEach( (timeEntry, index) => {
      if (this.deleteTaskId === timeEntry.task_id) {
        this.timeEntryArray.splice(index, 1);
        storage.remove(timeEntry.id);
      }
    });

    this.deleteTaskId = null;
    this.showAlertToDelete = false;
    this.displayTask();
  }

  timeDifference(taskId) {
    const currentTime = moment.utc();
    const timeEntry = this.timeEntryArray.find(it => it.task_id === taskId && !it.stopped_at);
    return currentTime.diff(timeEntry.started_at, 'seconds');
  }

  startAndStopTimer(myData) {
    if (myData.active) {
      console.log("Prev Time: " + myData.time);
      const diff = this.timeDifference(myData.id);
      myData.time = diff + myData.time;
      console.log("New Time: " + myData.time);
      myData.active = !myData.active;
      this.saveDataToStorage(myData);
      this.displayDate_th = this.currDate.format('DD MMMM YYYY');
      this.checkDate(this.currDate);
      this.displayTask();
      this.routeActiveService.changeTrackingStatus(false);
    } else {
      const saveTask = this.workarray.find(it => it.active);
      if (saveTask) { this.saveDataToStorage(saveTask); }

      this.workarray.map((it) => {
        it.active = false;
      });

      const nowDate = moment().format('DD MMMM YYYY');
      if (!moment(this.displayDate_th).isSame(nowDate, 'day') || moment(myData.date).isSame(this.yesterdayDate, 'day')) {
        const taskId = uuidv4();
        const timeEntrieId = uuidv4();
        storage.setSync(taskId, { id: taskId, name: myData.task, user_id: myData.userId,
          category_id: myData.categoryId, count_date: moment().format('YYYYMMDD'), duration_in_minutes: 0});
        storage.get(taskId, (error, data) => {
          this.pushToWorkArray(data, true);
          this.createNewTimeEntry(data);
          this.currDate = moment(new Date());
          this.displayDate_th = this.currDate.format('DD MMMM YYYY');
          this.taskInToday();
          this.checkDate(this.currDate);
        });
      } else {
        myData.active = true;
        this.createNewTimeEntry(myData);
        this.displayTask();
      }

      this.routeActiveService.changeTrackingStatus(true);
    }
  }

  activeTimer() {
    let today = moment(new Date()).format('YYYY-MM-DD');
    let now;
    let syncCount = 0;
    setInterval( r => {
      now = moment(new Date()).format('YYYY-MM-DD');
      if (moment(now).isAfter(today)) {
        today = moment(new Date()).format('YYYY-MM-DD');
        this.currDate = moment(new Date());
        this.displayDate_th = this.currDate.format('DD MMMM YYYY');
        this.taskInToday();
        this.checkDate(this.currDate);
      }

      if (syncTime === syncCount) {
        this.fillterTaskToSync();
        syncCount = 0;
      }
      syncCount += 1;

      this.workarray.filter(it => it.active)
        .map(it => {
          const diff = this.timeDifference(it.id);
          it.displayTime = `${this.calculateSecondToHours(it.time + diff)}`;
        });
    }, 1000);
  }

  manageIdleTime(idleTime) {
    let keep = 0;
    this.workarray.filter(it => it.active)
      .map(it => {
        console.log("===+ Idle Time +===");
        console.log("Prev Time: " + it.time);
        it.time = it.time - idleTime;
        console.log("New Time: " + it.time);
      });
  }

  prevDay() {
    this.currDate = moment(this.currDate.add(-1, 'days'));
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    this.taskInToday();
    this.checkDate(this.currDate);
  }

  nextDay() {
    const today = moment(new Date());
    if (moment(this.currDate).isBefore(today, 'day')) {
      this.currDate = moment(this.currDate.add(1, 'days'));
      this.displayDate_th = this.currDate.format('DD MMMM YYYY');
      this.taskInToday();
      this.checkDate(this.currDate);
    }
  }
}
