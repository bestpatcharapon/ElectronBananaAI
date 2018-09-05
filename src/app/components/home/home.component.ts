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
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  providers: [ MyDataService ]
})
export class HomeComponent implements OnInit {
  private count;

  currDate;
  displayYesterday;
  displayDate;
  displayTime;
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
    this.displayDate = this.currDate.format('DD MMMM YYYY');
    this.dataForYesterday();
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
    this.displayDate = this.currDate.format('DD MMMM YYYY');
    const today = moment(new Date());
    if (!moment(this.currDate).isSameOrAfter(today, 'day')) {
      this.showNextButton = false;
    }
  }

  nextDay() {
    this.currDate = moment(this.currDate.add(1, 'days'));
    this.displayDate = this.currDate.format('DD MMMM YYYY');
    const today = moment(new Date());
    if (moment(this.currDate).isSameOrAfter(today, 'day')) {
      this.showNextButton = true;
    }
  }

  dataForToday() {
    return this.workarray.filter(it => it.date === this.currDate.format('YYYYMMDD'));
  }

  dataForYesterday() {
    this.currDate = moment(this.currDate.add(-1, 'days'));
    this.displayYesterday = this.currDate.format('DD MMMM YYYY');
    const arr = this.workarray.filter(it => it.date === this.currDate.format('YYYYMMDD'));
    this.currDate = moment(this.currDate.add(1, 'days'));
    return arr;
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
