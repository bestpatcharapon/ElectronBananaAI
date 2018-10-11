import { Component, OnInit } from '@angular/core';
import { MyDataService } from '../../providers/my_data.service';
import { Workarray } from '../../model/workarray';
import { TimeEntry } from '../../model/timeentry';
import { RouteActiveService } from '../../route-active.service';
import * as moment from 'moment';
import storage from 'electron-json-storage';
import uuidv4 from 'uuid/v4';

const os = require('os');

@Component({
  selector: 'app-home',
  templateUrl: './mainApp.component.html',
  styleUrls: ['./mainApp.component.scss'],
  providers: [ MyDataService ]
})

export class MainAppComponent implements OnInit {
  private count;
  private sumToday;
  private sumYesterday;

  calendar: Date;
  currDate;
  yesterdayDate;
  displayDate_day;
  displayDate_th;
  displaySumToday;
  displaySumYesterday;
  displayYesterday_day;
  displayYesterday_th;
  isStartTracking: boolean;
  isEditTask;
  projectArray: any;
  showNextButton: boolean;
  showYesterday: boolean;
  showToday: boolean;
  showCalendar: boolean;
  workarray: Workarray[];
  timeEntryArray: TimeEntry[];
  selectProject: any;

  constructor(private myDataService: MyDataService, private routeActiveService: RouteActiveService) {
    this.routeActiveService.routeActived.subscribe(resp => {
      this.isEditTask = [false, null];
      if (resp === 'isStartTrackingPage') {
        this.isStartTracking = false;
      } else {
        this.isStartTracking = true;
      }
    });

    this.routeActiveService.userProject.subscribe(resp => {
      this.projectArray = this.routeActiveService.userProject.value;
    });
  }

  ngOnInit() {
    this.currDate = moment(new Date());
    this.showToday = false;
    this.showYesterday = true;
    this.showNextButton = false;
    this.showCalendar = false;
    this.workarray = [];
    this.timeEntryArray = [];
    this.getProjectToDisplay();
    this.activeTimer();
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    this.displayDate_day = 'Today';
    this.projectInYesterday();
    this.projectInToday();
    this.selectProject = null;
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
      });
    } else if (timeEntryId) {
      const saveTask = this.workarray.filter(it => it.active);
      if (saveTask[0]) { this.saveDataToStorage(saveTask[0]); }

      this.workarray.map((it) => {
        it.active = false;
      });

      storage.get(taskId, (error, data) => {
        this.pushToWorkArray(data, true);
      });

      storage.get(timeEntryId, (error, data) => {
        this.pushToTimeEntryArray(data);
      });

    } else {
      if (taskId) {
        storage.get(taskId, (error, data) => {
          this.pushToWorkArray(data, false);
        });
      }
    }
    this.isEditTask = [false, null];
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
    if (moment(this.currDate).isBefore(today, 'day')) {
      this.displayDate_day = this.currDate.format('dddd');
      this.showNextButton = true;
    } else if (moment(this.currDate).isSame(today, 'day')) {
      this.displayDate_day = 'Today';
      this.showNextButton = false;
    } else {
      this.displayDate_day = this.currDate.format('dddd');
      this.showNextButton = false;
    }
  }

  getProjectToDisplay() {
    storage.getAll((error, data) => {
      const keys = Object.keys(data);
      keys.forEach(key => {
        if (data[key].category_id) {
          this.pushToWorkArray(data[key], false);
        } else if (data[key].started_at && data[key].stopped_at === null) {
          this.pushToTimeEntryArray(data[key]);
        }
      });
    });
  }

  projectInToday() {
    this.sumToday = 0;
    this.sumToday = this.workarray.filter(it =>
      it.date === this.currDate.format('YYYYMMDD'))
      .reduce((x, y) => { return x += y.time; }, 0);
    this.displaySumToday = this.calculateSecondToDisplay(this.sumToday);
    return this.workarray.filter(it => it.date === this.currDate.format('YYYYMMDD') && it.active === false);
  }

  projectInYesterday() {
    this.sumYesterday = 0;
    this.currDate = moment(this.currDate.add(-1, 'days'));
    this.yesterdayDate = this.currDate.format('YYYYMMDD');
    this.displayYesterday_day = this.currDate.format('dddd');
    this.displayYesterday_th = this.currDate.format('DD MMMM YYYY');
    const yesterday_array = this.workarray.filter(it => it.date === this.currDate.format('YYYYMMDD'));
    yesterday_array.map(it => {
      this.sumYesterday += +it.time;
    });
    this.displaySumYesterday = this.calculateSecondToDisplay(this.sumYesterday);
    this.currDate = moment(this.currDate.add(1, 'days'));
    return yesterday_array;
  }

  calculateMinuteToDisplay(time) {
    if (time == null) { time = 0; }
    const hour = Math.floor(time / 60).toString();
    const minute = Math.floor((time % 60) * 1.67).toString();
    return hour + '.' + minute.padStart(2, '0');
  }

  calculateSecondToDisplay(second) {
    if (second == null) { second = 0; }
    const hour = Math.floor(second / 3600).toString();
    const minute = Math.floor((second % 3600) / 36).toString();
    return hour + '.' + minute.padStart(2, '0');
  }

  calculateTimeToMinute(time) {
    if (time == null) { time = 0; }
    return time / 60;
  }

  saveDataToStorage(taskData) {
    storage.set(taskData.id, { id: taskData.id, name: taskData.task, user_id: taskData.userId,
      category_id: taskData.categoryId, count_date: taskData.date, duration_in_minutes: this.calculateTimeToMinute(taskData.time)});

    const saveTimeEntry = this.timeEntryArray.filter(it => it.task_id === taskData.id && it.stopped_at === null);
    if (saveTimeEntry[0]) {
      const stoppedAt = moment.utc().format();
      storage.set(saveTimeEntry[0].id, { id: saveTimeEntry[0].id, started_at: saveTimeEntry[0].started_at, stopped_at: stoppedAt,
        task_id: saveTimeEntry[0].task_id, machine_name: saveTimeEntry[0].machine_name});
      saveTimeEntry[0].stopped_at = stoppedAt;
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

    storage.set(timeEntrieId, { id: timeEntrieId, started_at: startedAt, stopped_at: null,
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
    createWorkArray.displayTime = this.calculateMinuteToDisplay(data.duration_in_minutes);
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

  startAndStopTimer(myData) {
    if (myData.active) {
      myData.active = !myData.active;
      this.saveDataToStorage(myData);
    } else {
      const saveTask = this.workarray.filter(it => it.active);
      if (saveTask[0]) { this.saveDataToStorage(saveTask[0]); }

      this.workarray.map((it) => {
        it.active = false;
      });

      const nowDate = moment().format('DD MMMM YYYY');
      if (!moment(this.displayDate_th).isSame(nowDate, 'day') || moment(myData.date).isSame(this.yesterdayDate, 'day')) {
        const taskId = uuidv4();
        const timeEntrieId = uuidv4();
        storage.set(taskId, { id: taskId, name: myData.task, user_id: myData.userId,
          category_id: myData.categoryId, count_date: moment().format('YYYYMMDD'), duration_in_minutes: 0});
        storage.get(taskId, (error, data) => {
          this.pushToWorkArray(data, true);
          this.createNewTimeEntry(data);
        });
      } else {
        myData.active = true;
        this.createNewTimeEntry(myData);
      }
    }
  }

  activeTimer() {
    setInterval( r => {
      this.workarray.filter(it => it.active)
        .map(it => {
          it.time = +it.time + 1;
          it.displayTime = `${this.calculateSecondToDisplay(it.time)}`;
        });
    }, 1000);
  }

  runningTask() {
    return this.workarray.filter(it => it.active === true);
  }

  prevDay() {
    this.currDate = moment(this.currDate.add(-1, 'days'));
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    this.projectInToday();
    this.projectInYesterday();
    const today = moment(new Date());
    if (moment(this.currDate).isBefore(today, 'day')) {
      this.displayDate_day = this.currDate.format('dddd');
      this.showNextButton = true;
    }
  }

  nextDay() {
    const today = moment(new Date());
    if (moment(this.currDate).isBefore(today, 'day')) {
      this.currDate = moment(this.currDate.add(1, 'days'));
      this.displayDate_th = this.currDate.format('DD MMMM YYYY');
      this.projectInToday();
      this.projectInYesterday();
      if (moment(this.currDate).isSame(today, 'day')) {
        this.displayDate_day = 'Today';
        this.showNextButton = false;
      } else {
        this.displayDate_day = this.currDate.format('dddd');
      }
    }
  }
}
