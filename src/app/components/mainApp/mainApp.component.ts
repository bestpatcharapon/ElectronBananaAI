import { Component, OnInit } from '@angular/core';
import Store from '../../../../store.js';
import { MyDataService } from '../../providers/my_data.service';
import { Workarray } from '../../model/workarray';
import { RouteActiveService } from '../../route-active.service';
import * as moment from 'moment';

let store = new Store({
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
  displayYesterday_day;
  displayYesterday_th;
  displayDate_day;
  displayDate_th;
  displayTime;
  displaySumToday;
  displaySumYesterday;
  showToday: boolean;
  showYesterday: boolean;
  showNextButton: boolean;
  projectArray: any;
  workarray: Array<Workarray>;
  isStartTracking: boolean;

  constructor(private myDataService: MyDataService, private routeActiveService: RouteActiveService) {
    this.routeActiveService.routeActived.subscribe(resp => {
        if (resp === 'isStartTrackingPage') {
          this.isStartTracking = false;
        } else {
          this.isStartTracking = true;
        }
      });
  }

  ngOnInit() {
    this.currDate = moment(new Date());
    this.showToday = false;
    this.showYesterday = true;
    this.showNextButton = true;
    this.workarray = [];
    this.getPastelProject();
    this.displayProject();
    this.activeTimer();
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    this.displayDate_day = 'Today';
    this.dataForYesterday();
    this.dataForToday();
  }

  finishStartTimeTracking(value) {
    this.count = store.get('projectCount');
    console.log('Old count is' + this.count);

    store = new Store({
      configName: 'projectTimer',
      defaults: { projectCount: 0 }
    });

    this.count = store.get('projectCount');
    console.log('New count is' + this.count);

    // location.reload();
    // if (value) {
      // this.displayProject();
    // }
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

  getPastelProject() {
    this.myDataService.getData().subscribe(resp => {
      this.projectArray = resp;
    }, e => {
      console.log(e);
    });
  }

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

  startAndStopTimer(myData) {
    if (myData.active) {
      myData.active = !myData.active;

      let i = 0;
      for (const entry of this.workarray) {
        store.set(i, { project: entry.project ,
          note: entry.note, time: entry.time, displayTime: '', active: false, date: entry.date});
          i += 1;
      }

      // send api to pastel
      this.sendToPastel();

      this.displayProject();
    } else {
      this.workarray.map((it) => {
        it.active = false;
      });

      myData.active = true;
    }
  }

  prevDay() {
    this.currDate = moment(this.currDate.add(-1, 'days'));
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    this.dataForToday();
    this.dataForYesterday();
    const today = moment(new Date());
    if (moment(this.currDate).isBefore(today, 'day')) {
      this.displayDate_day = this.currDate.format('dddd');
      this.showNextButton = false;
    } else if (moment(this.currDate).isSame(today, 'day')) {
      this.displayDate_day = 'Today';
    } else {
      this.displayDate_day = this.currDate.format('dddd');
    }
  }

  nextDay() {
    this.currDate = moment(this.currDate.add(1, 'days'));
    this.displayDate_th = this.currDate.format('DD MMMM YYYY');
    this.dataForToday();
    this.dataForYesterday();
    const today = moment(new Date());
    if (moment(this.currDate).isSameOrAfter(today, 'day')) {
      if (moment(this.currDate).isSame(today, 'day')) {
        this.displayDate_day = 'Today';
      } else {
        this.displayDate_day = this.currDate.format('dddd');
        this.showNextButton = true;
      }
    } else {
      this.displayDate_day = this.currDate.format('dddd');
    }
  }

  dataForToday() {
    this.sumToday = 0;
    this.workarray.filter(it =>
      it.date === this.currDate.format('YYYYMMDD'))
      .map(it => {
        this.sumToday += +it.time;
      });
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

  runningTask() {
    return this.workarray.filter(it => it.active === true);
  }

  sendToPastel() {
    this.myDataService.sendData(this.workarray).subscribe(resp => {
      console.log(resp);
    }, e => {
      console.log(e);
    });
  }

}
