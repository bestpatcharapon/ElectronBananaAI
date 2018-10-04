import { Component, OnInit } from '@angular/core';
import Store from '../../../../store.js';
import { MyDataService } from '../../providers/my_data.service';
import { Workarray } from '../../model/workarray';
import storage from 'electron-json-storage';
import { RouteActiveService } from '../../route-active.service';
import * as moment from 'moment';

const store = new Store({
  configName: 'projectTimer',
  defaults: { projectCount: 0 }
});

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

  currDate;
  displayDate_day;
  displayDate_th;
  displayTime;
  displaySumToday;
  displaySumYesterday;
  displayYesterday_day;
  displayYesterday_th;
  editarray: Workarray;
  isStartTracking: boolean;
  projectArray: any;
  showNextButton: boolean;
  showYesterday: boolean;
  showToday: boolean;
  updateTaskName;
  updateProjectName;
  updateProjectTime;
  workarray: Array<Workarray>;
  runningTimer: Workarray;
  runningStatus: boolean;

  selectproject: any;

  constructor(private myDataService: MyDataService, private routeActiveService: RouteActiveService) {
    this.routeActiveService.routeActived.subscribe(resp => {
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
    this.workarray = [];
    this.editarray = new Workarray();
    this.runningTimer = new Workarray();
    this.runningStatus = false;
    this.cancelEditTask();
    this.displayProject();
    this.startTimer();
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    this.displayDate_day = 'Today';
    this.dataForYesterday();
    this.dataForToday();
    this.selectproject = null;
  }

// ======= Finished from AddTrackingTime =======
  finishStartTimeTracking(startId, selected, start) {
    this.selectproject = selected;
    if (start) {
      storage.get(startId, (error, data) => {
        this.runningTimer.project = this.selectproject[0];
        this.runningTimer.task = data.name;
        this.runningTimer.time = 0;
        this.runningTimer.active = true;
      });
      this.runningStatus = true;
    } else {
      if (startId) {
        storage.get(startId, (error, data) => {
          this.runningTimer.project = this.selectproject[0];
          this.runningTimer.task = data.name;
          this.runningTimer.time = data.duration_in_minutes * 60;
          this.runningTimer.active = false;
          this.runningTimer.displayTime = this.calculateSecondToDisplay(this.runningTimer.time);
          });
        this.runningStatus = true;
      } else {
        this.runningStatus = false;
      }
    }
  }

  startTimer() {
    setInterval( r => {
      if (this.runningTimer.active) {
        this.runningTimer.time += 1;
        this.runningTimer.displayTime = `${this.calculateSecondToDisplay(this.runningTimer.time)}`;
      }
    }, 1000);
  }

  filterToSaveNewTimeEntry(myData) {
    let checkFilter = false;
    let checkDuplicate;
    this.count = store.get('projectCount');
    for (let i = 0; i < this.count; i++) {
      checkDuplicate = store.get(i);
      if (checkDuplicate.project === myData.project && checkDuplicate.task === myData.task &&
        checkDuplicate.note === myData.note && checkDuplicate.date === myData.date) {
          checkFilter = true;
          store.set(i, { project: checkDuplicate.project, task: checkDuplicate.task,
            note: checkDuplicate.note, time: myData.time, displayTime: '', active: true, date: checkDuplicate.date});
      } else {
        store.set(i, { project: checkDuplicate.project, task: checkDuplicate.task,
            note: checkDuplicate.note, time: checkDuplicate.time, displayTime: '', active: false, date: checkDuplicate.date});
      }
    }
    return checkFilter;
  }
// ======= Finished from AddTrackingTime =======

// ======= Timer =======
  activeTimer() {
    setInterval( r => {
      this.workarray.filter(it => it.active)
        .map(it => {
          it.time = +it.time + 1;
          it.displayTime = `${this.calculateSecondToDisplay(it.time)}`;
        });
    }, 1000);
  }

  startAndStopTimer(myData) {
    if (myData.active) {
      myData.active = !myData.active;

      let i = 0;
      for (const entry of this.workarray) {
        store.set(i, { project: entry.project, task: entry.task,
          note: entry.note, time: entry.time, displayTime: '', active: false, date: entry.date});
          i += 1;
      }

      // this.sendToPastel();
      this.cancelEditTask();
      this.displayProject();
    } else {
      this.workarray.map((it) => {
        it.active = false;
      });
      myData.active = true;
    }
  }

  runningTask() {
    return this.workarray.filter(it => it.active === true);
  }
// ======= Timer =======

// ======= Display Task =======
  displayProject() {
    this.count = store.get('projectCount');
    for (let i = 0; i < this.count; i++) {
      this.workarray[i] = store.get(i);
    }
    console.log(this.workarray);
    this.workarray.map(it => {
      it.displayTime = `${this.calculateSecondToDisplay(it.time)}`;
    });
  }

  calculateSecondToDisplay(second) {
    if (second == null) { second = 0; }
    const hour = Math.floor(second / 3600);
    const minute = Math.floor((second % 3600) / 36);
    return hour + '.' + minute.toString().padStart(2, '0');
  }

  prevDay() {
    this.currDate = moment(this.currDate.add(-1, 'days'));
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    this.dataForToday();
    this.dataForYesterday();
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
      this.dataForToday();
      this.dataForYesterday();
      if (moment(this.currDate).isSame(today, 'day')) {
        this.displayDate_day = 'Today';
        this.showNextButton = false;
      } else {
        this.displayDate_day = this.currDate.format('dddd');
      }
    }
  }

  dataForToday() {
    this.sumToday = 0;
    this.sumToday = this.workarray.filter(it =>
      it.date === this.currDate.format('YYYYMMDD'))
      .reduce((x, y) => { return x += y.time; }, 0);
    this.displaySumToday = this.calculateSecondToDisplay(this.sumToday);
    return this.workarray.filter(it => it.date === this.currDate.format('YYYYMMDD'));
  }

  dataForYesterday() {
    this.sumYesterday = 0;
    this.currDate = moment(this.currDate.add(-1, 'days'));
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
// ======= Display Task =======

// ======= Edit Update Delete Task =======
  calculateTimeToSecond(Time) {
    let front;
    let back;
    if (Time) {
      if (Time.toString().search(':') === 1) {
        Time = Time.toString().replace(':', '.');
        front = Math.floor(+Time) * 3600;
        back = +(+Time % 1).toFixed(2) * 6000;
        return front + back;
      } else {
        front = Math.floor(+Time) * 3600;
        back = +(+Time % 1).toFixed(2) * 3600;
        return front + back;
      }
    }
    return 0;
  }

  setFieldEditTask(myData) {
    this.editarray = myData;
    this.updateTaskName = myData.task;
    this.updateProjectName = myData.project;
    this.updateProjectTime = this.calculateSecondToDisplay(myData.time);

  }

  updateEditTask() {
    this.editarray.task = this.updateTaskName;
    this.editarray.project = this.updateProjectName;
    this.editarray.time = this.calculateTimeToSecond(this.updateProjectTime);

    let i = 0;
    for (const entry of this.workarray) {
      store.set(i, { project: entry.project, task: entry.task,
        note: entry.note, time: entry.time, displayTime: '', active: entry.active, date: entry.date});
        i += 1;
    }

    // this.sendToPastel();
    this.cancelEditTask();
    this.displayProject();
  }

  cancelEditTask() {
    this.editarray = null;
    this.updateTaskName = '';
    this.updateProjectName = '';
    this.updateProjectTime = '';
  }
// ======= Edit And Update Task =======
}
