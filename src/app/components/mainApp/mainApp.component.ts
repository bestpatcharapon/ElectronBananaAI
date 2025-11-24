import { Component, OnInit } from '@angular/core';
import { MyDataService } from '../../providers/my_data.service';
import { Workarray } from '../../model/workarray';
import { TimeEntry } from '../../model/timeentry';
import { StandupReportarray } from '../../model/standupreportarray';
import { Standuparray } from '../../model/standuparray';
import { RouteActiveService } from '../../route-active.service';
import * as moment from 'moment';
import storage from 'electron-json-storage';
import uuidv4 from 'uuid/v4';
import { NgbDatepickerConfig, NgbCalendar, NgbDate, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { AppConfig } from '../../../environments/environment';
import { Notifyarray } from '../../model/notifyarray';
import { shell } from 'electron';
const { remote } = require( "electron" );

const os = require('os');
const syncTime = 5000; // millisecond = 5 sec
const NOTIFICATION_TITLE = 'Sandclock'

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

  checkMenu: string;

  model: NgbDateStruct;
  currDate;
  yesterdayDate;
  displayDate_day;
  displayDate_th;
  dayoff_type;
  displaySumToday;
  displaySumYesterday;
  displayYesterday_day;
  displayYesterday_th;
  isEditTask;
  isToday: boolean;
  isWorkDay: boolean;
  projectArray: any;
  showNextButton: boolean;
  hiddenYesterday: boolean;
  hiddenStandup: boolean;
  showCalendar: boolean;
  showAlertToDelete: boolean;
  showAlertNoti: boolean;
  completeStandup: boolean;
  standupAlert: String;
  workarray: Workarray[];
  timeEntryArray: TimeEntry[];
  todayArray: Workarray[];
  todayStandupArray: StandupReportarray[];
  yesterdayArray: Workarray[];
  yesterdayStandupArray: StandupReportarray[];
  standupArray: Standuparray[];
  standupReportArray: StandupReportarray[];
  holidayArray: String[];
  leaveArray: any[];
  selectProject: any;
  deleteTaskId;
  projectName;
  alertText;
  alertStandupProject: String[];
  notify_array: Notifyarray[];

  constructor(private myDataService: MyDataService, private routeActiveService: RouteActiveService,
    config: NgbDatepickerConfig, calendar: NgbCalendar) {
    this.routeActiveService.routeActived.subscribe(route => {
      this.isEditTask = [false, null];
      if (route === 'isStartTrackingPage') {
        this.checkMenu = 'startTrackingPage';
      } else if (route === 'isStandupPage') {
        this.checkMenu = 'standupPage';
      } else if (route === 'Share') {
        this.checkMenu = 'share';
      } else if (route === 'About') {
        this.checkMenu = 'about';
      } else if (route === 'Changelog') {
        this.checkMenu = 'changelog';
      } else if (route === 'Setting') {
        this.checkMenu = 'setting';
      } else if (route === 'Notify') {
        this.checkMenu = 'notify';
      }  else {
        this.checkMenu = 'mainApp';
      }
    });

    this.routeActiveService.userProject.subscribe(resp => {
      this.projectArray = this.routeActiveService.userProject.value;
    });

    this.routeActiveService.currentDate.subscribe(resp => {
      if (this.routeActiveService.currentDate.value) {
        this.currDate = this.routeActiveService.currentDate.value;
        this.updateDisplayDateLabel();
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
    this.standupArray = [];
    this.standupReportArray = [];
    this.todayStandupArray = [];
    this.yesterdayStandupArray = [];
    this.holidayArray = [];
    this.leaveArray = [];
    this.getProjectToDisplay();
    this.hiddenYesterday = true;
    this.hiddenStandup = false;
    this.showNextButton = false;
    this.showCalendar = false;
    this.isToday = true;
    this.isWorkDay = true;
    this.showAlertToDelete = false;
    this.showAlertNoti = false;
    this.activeTimer();
    this.updateDisplayDateLabel();
    this.displayDate_day = 'Today';
    this.selectProject = null;
    this.alertStandupProject = [];
    this.alertText = "";
    this.standupAlert = "";
    this.completeStandup = false;

    setTimeout(() => {
      this.standupInToday();
    }, syncTime);

    let notifyStorage = window.localStorage.getItem(AppConfig.environment + "notify");
    if (notifyStorage == null) {
      this.notify_array = [];
    }else{
      this.notify_array = JSON.parse(notifyStorage);
      this.clearStandupInNotifyArray();
    }
  }

  finishStartTimeTracking(taskId, timeEntryId, selected) {
    this.clearAllActiveTask();
    this.selectProject = selected;
    if (this.selectProject[2]) {
      this.workarray.forEach( (task, index) => {
        if (taskId === task.id) {
          this.workarray.splice(index, 1);
        }
      });
      storage.get(AppConfig.environment + taskId, (error, data) => {
        this.pushToWorkArray(data, false);
        this.displayTask();
      });
    } else if (timeEntryId) {
      const saveTask = this.workarray.find(it => it.active);
      if (saveTask) { this.saveDataToStorage(saveTask); }

      this.workarray.map((it) => {
        it.active = false;
      });

      storage.get(AppConfig.environment + taskId, (error, data) => {
        this.pushToWorkArray(data, true);
      });

      storage.get(AppConfig.environment + timeEntryId, (error, data) => {
        this.pushToTimeEntryArray(data);
      });

      this.displayTask();
      this.routeActiveService.changeTrackingStatus(true);
    } else {
      if (taskId) {
        this.clearTaskInNotifyArray(this.currDate.format('DD/MM/YYYY'));
        storage.get(AppConfig.environment + taskId, (error, data) => {
          this.pushToWorkArray(data, false);
          this.displayTask();
        });
      }
    }
    this.updateDisplayDateLabel();
    this.checkDate(this.currDate);
    this.isEditTask = [false, null];
    this.showCalendar = false;

  }

  finishStandup(standup_id) {

    if (standup_id != undefined) {
      const today = moment(new Date());
      this.todayStandupArray = [];
      this.completeStandup =true;
      this.clearStandupInNotifyArray();
  
      storage.get(AppConfig.environment + "_standup_report_" + standup_id, (error, data) => {
        if(data.standup_date instanceof Date) {
          data.standup_date = data.standup_date.format('YYYY-MM-DD')
        }
        this.pushToStandupReportArray(data);
  
        this.standupArray.forEach(standup => {
          var start_date =  (standup.start_date != undefined) ? new Date(standup.start_date) : new Date();
          var end_date = (standup.end_date != undefined) ? new Date(standup.end_date) : new Date();
          if ((start_date <= this.currDate && end_date >= this.currDate) && standup["repeat_" + this.currDate.format('dddd').toLowerCase()] == true) {
            if (this.todayStandupArray.filter(it => it.project_id == standup.id && it.standup_date == this.currDate.format('YYYY-MM-DD')).length == 0 && this.currDate.format('YYYY-MM-DD') == today.format('YYYY-MM-DD') &&
              this.standupReportArray.filter(it => it.project_id == standup.id && it.standup_date == this.currDate.format('YYYY-MM-DD')).length == 0) {
              const createStandupReport = new StandupReportarray();
              createStandupReport.standup_date = this.currDate.format('YYYY-MM-DD');
              createStandupReport.project_id = standup.id;
              createStandupReport.standupConfig = standup;
              this.todayStandupArray.push(createStandupReport);
            }else if (this.todayStandupArray.filter(it => it.project_id == standup.id && it.standup_date == this.currDate.format('YYYY-MM-DD')).length == 0 && 
              this.standupReportArray.filter(it => it.project_id == standup.id && it.standup_date == this.currDate.format('YYYY-MM-DD')).length != 0) {
              this.todayStandupArray.push(this.standupReportArray.filter(it => it.project_id == standup.id && it.standup_date == this.currDate.format('YYYY-MM-DD'))[0]);
            }
          }

          let reports = this.todayStandupArray.filter(it => it.project_id == standup.id && it.standup_date === today.format('YYYY-MM-DD'));
          reports.forEach(report => {
            if (report.note == undefined) {
              this.completeStandup = false;
              this.pushToNotifyArray("Standup", "Please sent standup report for " , standup.name, report);
            }
          });

        });
      });

    }
    
    this.todayStandupArray.sort((n, m) => (n.id > m.id ? -1 : 1));
    
    this.updateDisplayDateLabel();
    this.checkDate(this.currDate);
    this.isEditTask = [false, null];
    this.showCalendar = false;
  }

  finishNotify(notifySelect) {
    if(notifySelect.type == "Standup"){
      this.toEditStandup(notifySelect.param);
    }else {
      var dateParts = notifySelect.text.split("/");
      var dateObject = {year: +dateParts[2], month: dateParts[1], day:+dateParts[0]}; 
      this.onDateSelection(dateObject);
    }
  }

  clearAllActiveTask() {
    this.workarray.forEach( (task, index) => {
      if(task.active == true) {
        this.startAndStopTimer(task);
      }
    });
  }

  toStartTrackingTimePage() {
    this.routeActiveService.changeRoute('isStartTrackingPage');
  }

  toEditTask(taskId) {
    this.routeActiveService.changeRoute('isStartTrackingPage');
    this.isEditTask = [true, taskId.id];
  }

  toEditStandup(standupId) {
    this.routeActiveService.changeRoute('isStandupPage');
    if (standupId.id != undefined) {
      this.isEditTask = [true, standupId.id, standupId.project_id];
    }else {
      this.isEditTask = [false, null, standupId.project_id];
    }
  }

  onDateSelection(date) {
    this.currDate.set({'year': date.year, 'month': date.month - 1, 'date': date.day});
    this.updateDisplayDateLabel();
    this.checkDate(this.currDate);
    this.showCalendar = false;
  }

  checkDate(date) {
    this.model = {year: +date.format('YYYY'), month: +date.format('M'), day: +date.format('D')};

    let chktodayArray = this.workarray.filter(it => it.date === this.currDate.format('YYYYMMDD') && it.active === false);
    let leaveArray = this.leaveArray.find(t => (t.date === this.currDate.format('YYYY-MM-DD')) && (t.isHalfDay == false));
    let isHoliday = (this.holidayArray.some(t => t === this.currDate.format('YYYY-MM-DD')) || this.currDate.format('dddd') == "Saturday" || this.currDate.format('dddd') == "Sunday");
    if (chktodayArray.length == 0 && leaveArray == undefined && !isHoliday) {
      const month_check = moment().utc().add(-1, 'months');
      this.myDataService.syncTaskToPastel(this.routeActiveService.userToken.value, [], [], os.hostname(), this.currDate, month_check)
      .subscribe(resp => {
        this.saveSyncToStorage(resp);
        this.setWorkDate(date);
        this.displayTask();
      });
    } else {
      this.setWorkDate(date);
      this.displayTask();
    }
  }

  saveSyncToStorage(resp){
    resp.forEach( (index) => {
      const day = moment(index.count_date).format('YYYYMMDD');
      if (storage.getSync(AppConfig.environment + index.id).category_id == undefined) {
        storage.setSync(AppConfig.environment + index.id, { id: index.id, name: index.name, user_id: index.user_id,
          category_id: index.category_id, count_date: day, duration_in_minutes: index.duration_in_minutes, is_OT: index.is_OT});
          this.pushToWorkArray({ id: index.id, name: index.name, user_id: index.user_id,
            category_id: index.category_id, count_date: day, duration_in_minutes: index.duration_in_minutes, is_OT: index.is_OT}, false);
      }

      index.time_entries.forEach( (time_entry) => {
        if (storage.getSync(AppConfig.environment + time_entry.id).started_at == undefined) {
          storage.setSync(AppConfig.environment + time_entry.id , { id: time_entry.id, started_at: time_entry.started_at, stopped_at: time_entry.stopped_at,
            task_id: time_entry.task_id, machine_name: time_entry.machine_name});
          this.pushToTimeEntryArray({ id: time_entry.id, started_at: time_entry.started_at, stopped_at: time_entry.stopped_at,
            task_id: time_entry.task_id, machine_name: time_entry.machine_name});
        }
      });
    });
  }

  setWorkDate(date) {
    const today = moment(new Date());
    if (moment(date).isBefore(today, 'day')) {
      this.displayDate_day = date.format('dddd');
      this.showNextButton = true;
      this.isToday = false;
      this.completeStandup = true;
      this.hiddenStandup = true;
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
        } else if (key.startsWith(AppConfig.environment + "_standup_project_")) {
          this.pushToStandupArray(data[key]);
        } else if (key.startsWith(AppConfig.environment + "_standup_report_")) {
          this.pushToStandupReportArray(data[key]);
        }  else if (key.startsWith(AppConfig.environment + "_holiday")) {
          this.pushToHolidayArray(data[key]);
        } else if (key.startsWith(AppConfig.environment + "_leave")) {
          this.pushToLeaveArray(data[key]);
        }
      });
      this.displayTask();
      // Check task in month
      this.checkNotifyTask()
    });
  }

  displayTask() {
    this.taskInToday();
    this.taskInYesterday();
  }

  taskInToday() {
    this.completeStandup = true;
    this.hiddenStandup = true;
    const today = moment(new Date());
    this.todayArray = [];
    this.todayStandupArray = [];
    this.sumToday = 0;
    if (!this.workarray) { this.workarray = []; }
    this.sumToday = this.workarray.filter(it =>
      it.date === this.currDate.format('YYYYMMDD'))
      .reduce((x, y) => { return x += y.time; }, 0);
    this.displaySumToday = this.calculateSecondToHours(this.sumToday);
    this.todayArray = this.workarray.filter(it => it.date === this.currDate.format('YYYYMMDD') && it.active === false);
    this.updateDisplayDateLabel();
            
    this.standupArray.forEach(standup => {
      var start_date =  (standup.start_date != undefined) ? new Date(standup.start_date) : new Date();
      var end_date = (standup.end_date != undefined) ? new Date(standup.end_date) : new Date();

      if ((start_date <= this.currDate && end_date >= this.currDate) && standup["repeat_" + this.currDate.format('dddd').toLowerCase()] == true) {
        
        if (this.todayStandupArray.filter(it => it.project_id == standup.id && it.standup_date == this.currDate.format('YYYY-MM-DD')).length == 0 && this.currDate.format('YYYY-MM-DD') == today.format('YYYY-MM-DD') &&
          this.standupReportArray.filter(it => it.project_id == standup.id && it.standup_date == this.currDate.format('YYYY-MM-DD')).length == 0) {
          const createStandupReport = new StandupReportarray();
          createStandupReport.standup_date = this.currDate.format('YYYY-MM-DD');
          createStandupReport.project_id = standup.id;
          createStandupReport.standupConfig = standup;
          this.todayStandupArray.push(createStandupReport);
        }else if (this.todayStandupArray.filter(it => it.project_id == standup.id && it.standup_date == this.currDate.format('YYYY-MM-DD')).length == 0 && 
          this.standupReportArray.filter(it => it.project_id == standup.id && it.standup_date == this.currDate.format('YYYY-MM-DD')).length != 0) {
          this.todayStandupArray.push(this.standupReportArray.filter(it => it.project_id == standup.id && it.standup_date == this.currDate.format('YYYY-MM-DD'))[0]);
        }
      }
      
      let reports = this.todayStandupArray.filter(it => it.project_id == standup.id && it.standup_date === today.format('YYYY-MM-DD'));
      reports.forEach(report => {
        if (report.note == undefined) {
          this.completeStandup = false;
          this.hiddenStandup = false;
        }
      });
    });
    this.todayStandupArray.sort((n, m) => (n.id > m.id ? -1 : 1));
  }

  taskInYesterday() {

    let currDate = moment(new Date());
    currDate = moment(currDate.add(-1, 'days'));
    let isholiday = true;
    this.sumYesterday = 0;
    this.hiddenYesterday = true;

    // Skip holiday
    while (isholiday) {
      if (this.holidayArray.some(t => t === currDate.format('YYYY-MM-DD')) || currDate.format('dddd') == "Saturday" || currDate.format('dddd') == "Sunday"
            || this.leaveArray.find(t => (t.date === currDate.format('YYYY-MM-DD')) && (t.isHalfDay == false))) {
        currDate = moment(currDate.add(-1, 'days'));
      }else {
        isholiday = false;
      }
    }
    this.yesterdayDate = currDate.format('YYYYMMDD');
    this.displayYesterday_day = currDate.format('dddd');
    this.displayYesterday_th = currDate.format('DD MMMM YYYY');
    if (!this.workarray) { this.workarray = []; }
    this.yesterdayArray = this.workarray.filter(it => it.date === currDate.format('YYYYMMDD') && it.active === false);
    this.yesterdayArray.map(it => {
      this.sumYesterday += +it.time;
    });
    this.displaySumYesterday = this.calculateSecondToHours(this.sumYesterday);

    let today = moment(new Date());
    const yesterday_noti = window.localStorage.getItem(AppConfig.environment + today.format('YYYYMMDD'));
    if (this.sumYesterday == 0 && this.leaveArray.find(t => (t.date === currDate.format('YYYY-MM-DD')) && (t.isHalfDay == true)) == undefined) {
      window.localStorage.setItem(AppConfig.environment + today.format('YYYYMMDD'),"true");
      window.localStorage.removeItem(AppConfig.environment + moment(today.add(-1, 'days')).format('YYYYMMDD'));
      this.pushToNotifyArray("Timetrack", "Please enter your work hours on " , currDate.format('DD/MM/YYYY'), currDate.format('DD/MM/YYYY'));
      
      if (yesterday_noti == undefined || yesterday_noti == "") {
        this.alertText ="Don't forget to clock your timesheet!";
        this.showAlertNoti = true;
        new Notification(NOTIFICATION_TITLE, { body: "Don't forget to clock your timesheet!" }).onclick = () => { window.focus(); }
      }
    }
  }

  standupInToday(){
    const today = moment(new Date());
    this.standupAlert = "";
    this.completeStandup = true;
    this.standupArray.forEach(standup => {
      if(standup.start_time == today.format("HH:mm") || (this.alertStandupProject.filter(it => it == standup.id).length == 0 && standup.start_time <= today.format("HH:mm"))) {
        let reports = this.todayStandupArray.filter(it => it.project_id == standup.id && it.standup_date === today.format('YYYY-MM-DD'));
        
        reports.forEach(report => {
          if (report.note == undefined) {
            this.standupAlert += standup.name + " , ";
            this.completeStandup = false;
            this.alertStandupProject.push(standup.id);

            this.pushToNotifyArray("Standup", "Please sent standup report for " , standup.name , report);
          }
        });
        
      }
    });
    if (this.standupAlert.endsWith(" , ")){
      this.standupAlert = this.standupAlert.substring(0, this.standupAlert.length - 3) + '.';
    }
    
    if (this.standupAlert != ""){
      this.alertText ="Please input standup report for project: \n" + this.standupAlert ;
      this.showAlertNoti = true;
      this.hiddenStandup = false;
      new Notification(NOTIFICATION_TITLE, { body:'Please input standup report for project: ' + this.standupAlert }).onclick = () => { window.focus(); }
    }else {
      this.hiddenStandup = true;
    }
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
    const token = this.routeActiveService.userToken.value;
    const machineName = os.hostname();
    let saveTask =  { id: taskData.id, name: taskData.task, user_id: taskData.userId, is_OT: taskData.is_OT,
      category_id: taskData.categoryId, count_date: taskData.date, duration_in_minutes: this.calculateTimeToMinute(taskData.time)}

    storage.setSync(AppConfig.environment + taskData.id, saveTask);
    this.myDataService.addTaskToPastel({task:saveTask , project :this.projectName, machine_name:machineName},token).subscribe(data => {});

    const saveTimeEntry = this.timeEntryArray.find(it => it.task_id === taskData.id && it.stopped_at === null);
    if (saveTimeEntry) {
      const stoppedAt = moment.utc().format();
      let timeEntry = { id: saveTimeEntry.id, started_at: saveTimeEntry.started_at, stopped_at: stoppedAt,
        task_id: saveTimeEntry.task_id, machine_name: saveTimeEntry.machine_name}
      
      storage.setSync(AppConfig.environment + saveTimeEntry.id, timeEntry);
      saveTimeEntry.stopped_at = stoppedAt;
      this.myDataService.addTimeEntryPastel({time_entry:timeEntry , project :this.projectName},token).subscribe(data => {});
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
    
    storage.setSync(AppConfig.environment + timeEntrieId, { id: timeEntrieId, started_at: startedAt, stopped_at: null,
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

  pushToStandupArray(data) {
    const createStandup = new Standuparray();
    createStandup.id = data.id;
    createStandup.name = data.name;
    createStandup.start_date = data.start_date;
    createStandup.end_date = data.end_date;
    createStandup.start_time = data.start_time;
    createStandup.repeat_monday = data.repeat_monday;
    createStandup.repeat_tuesday = data.repeat_tuesday;
    createStandup.repeat_wednesday = data.repeat_wednesday;
    createStandup.repeat_thursday = data.repeat_thursday;
    createStandup.repeat_friday = data.repeat_friday;
    createStandup.repeat_saturday = data.repeat_saturday;
    createStandup.repeat_sunday = data.repeat_sunday;
    this.standupArray.push(createStandup);
  }
  
  pushToStandupReportArray(data) {
    const createStandupReport = new StandupReportarray();
    createStandupReport.id = data.id;
    createStandupReport.note = data.note;
    createStandupReport.yesterday_task = data.yesterday_task;
    createStandupReport.today_task = data.today_task;
    createStandupReport.standup_date = data.standup_date;
    createStandupReport.project_id = data.project_id;
    createStandupReport.standupConfig = this.standupArray.find(it => it.id === data.project_id);
    this.standupReportArray.push(createStandupReport);
  }
  
  pushToHolidayArray(data) {
    data.forEach( (date) => {
      this.holidayArray.push(date.substring(0, 10));
    });
  }
  
  pushToLeaveArray(data) {
    data.forEach( (date) => {
      this.leaveArray.push(date);
    });
  }

  pushToNotifyArray(type , topic , text, param) {
    let chkdup = new Set(this.notify_array.map(a => a.text));
    if(!chkdup.has(text)){
      let notifyItem = new Notifyarray();
      notifyItem.type=type;
      notifyItem.topic=topic;
      notifyItem.text=text;
      notifyItem.param = param;
      
      this.notify_array.push(notifyItem);
      window.localStorage.setItem(AppConfig.environment + "notify", JSON.stringify(this.notify_array));
    }
  }

  clearStandupInNotifyArray() {
    this.notify_array = this.notify_array.filter(obj => obj.type != "Standup");
    window.localStorage.setItem(AppConfig.environment + "notify", JSON.stringify(this.notify_array));
  }
  
  clearTaskInNotifyArray(text) {
    this.notify_array = this.notify_array.filter(obj => obj.text != text);
    window.localStorage.setItem(AppConfig.environment + "notify", JSON.stringify(this.notify_array));
  }

  alertDeleteTask(taskId) {
    this.showAlertToDelete = true;
    this.deleteTaskId = taskId;
  }

  deleteTaskAndTimeEntry() {
    storage.remove(AppConfig.environment + this.deleteTaskId);
    const token = this.routeActiveService.userToken.value;
    this.workarray.forEach( (task, index) => {
      if (this.deleteTaskId === task.id) {
        this.workarray.splice(index, 1);
        this.myDataService.deleteTaskFromPastel(task.id, token).subscribe(data => {});
      }
    });

    this.timeEntryArray.forEach( (timeEntry, index) => {
      if (this.deleteTaskId === timeEntry.task_id) {
        this.timeEntryArray.splice(index, 1);
        storage.remove(AppConfig.environment + timeEntry.id);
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
      const diff = this.timeDifference(myData.id);
      myData.time = diff + myData.time;
      myData.active = !myData.active;
      this.saveDataToStorage(myData);
      this.updateDisplayDateLabel();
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
        storage.setSync(AppConfig.environment + taskId, { id: taskId, name: myData.task, user_id: myData.userId,
          category_id: myData.categoryId, count_date: moment().format('YYYYMMDD'), duration_in_minutes: 0});
        storage.get(AppConfig.environment + taskId, (error, data) => {
          this.pushToWorkArray(data, true);
          this.createNewTimeEntry(data);
          this.currDate = moment(new Date());
          this.updateDisplayDateLabel();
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
    setInterval( r => {
      now = moment(new Date()).format('YYYY-MM-DD');
      if (moment(now).isAfter(today)) {
        today = moment(new Date()).format('YYYY-MM-DD');
        this.currDate = moment(new Date());
        this.updateDisplayDateLabel();
        this.taskInToday();
        this.checkDate(this.currDate);
      }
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
        it.time = it.time - idleTime;
      });
  }

  prevDay() {
    this.currDate = moment(this.currDate.add(-1, 'days'));
    this.updateDisplayDateLabel();
    this.taskInToday();
    this.checkDate(this.currDate);
  }

  nextDay() {
    const today = moment(new Date());
    if (moment(this.currDate).isBefore(today, 'day')) {
      this.currDate = moment(this.currDate.add(1, 'days'));
      this.updateDisplayDateLabel();
      this.taskInToday();
      this.checkDate(this.currDate);
    }
  }

  updateDisplayDateLabel() {
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    let leave_type = (this.leaveArray.some(t => t.date === this.currDate.format('YYYY-MM-DD') && !t.isHalfDay) ? "[Leave]" : 
                    (this.leaveArray.some(t => t.date === this.currDate.format('YYYY-MM-DD') && t.isHalfDay)? "[Leave - Half day]" : ""));
     
    this.dayoff_type = (this.holidayArray.some(t => t === this.currDate.format('YYYY-MM-DD')) ? "[Holiday]" : leave_type);
    if (this.currDate.day() == 0 || this.currDate.day() == 6){
      this.dayoff_type = '[Weekend]';
    }
    this.isWorkDay = !['[Weekend]', '[Holiday]', '[Leave]'].includes(this.dayoff_type);
  }

  checkNotifyTask() {
    this.notify_array = [];
    let currDate = moment(new Date());
    currDate = moment(currDate.add(-1, 'days'));
    let month_check =  moment().add(-1, 'months');

    while(currDate >= month_check) {
      let isholiday = true;
      this.sumYesterday = 0;
      this.hiddenYesterday = true;

      // Skip holiday
      while (isholiday) {
        if (this.holidayArray.some(t => t === currDate.format('YYYY-MM-DD')) || currDate.format('dddd') == "Saturday" || currDate.format('dddd') == "Sunday"
            || this.leaveArray.find(t => (t.date === currDate.format('YYYY-MM-DD')) && (t.isHalfDay == false))) {
          currDate = moment(currDate.add(-1, 'days'));
        }else {
          isholiday = false;
        }
      }
      if (!this.workarray) { this.workarray = []; }
      this.yesterdayArray = this.workarray.filter(it => it.date === currDate.format('YYYYMMDD') && it.active === false);
      this.yesterdayArray.map(it => {
        this.sumYesterday += +it.time;
      });

      if (this.sumYesterday == 0 && this.leaveArray.find(t => (t.date === currDate.format('YYYY-MM-DD')) && (t.isHalfDay == true)) == undefined) {
        this.pushToNotifyArray("Timetrack", "Please enter your work hours on " , currDate.format('DD/MM/YYYY'), currDate.format('DD/MM/YYYY'));
      }
      
      currDate = moment(currDate.add(-1, 'days'));
    }
    
  }

  isLink(text: string): boolean {
    if (!text) {
      return false;
    }
    try {
      const url = new URL(text);
      // Optional: enforce only http/https protocols
      return url.protocol === "http:" || url.protocol === "https:";
    } catch (_) {
      // If the URL constructor throws an error, the string is not a valid URL
      return false;
    }
  }

  convertLinkDescription(reportDescription: string): string {
    return reportDescription.replace(/https?:\/\/([^\s]+)/g, (link) => {
      let title = link.replace(/https?:\/\/([^\s]+)/, '$1');
      title = title.toString().split('/').pop() || '';

      if (/\d+-[^\s]+/.test(title)) {
        title = title.replace('-', ' ');
        title = title.charAt(0).toUpperCase() + title.slice(1);
      } else {
        title = link;
      }

      return title;
    });
  }

  openExternal(link: string) {
    shell.openExternal(link);
  }

}
