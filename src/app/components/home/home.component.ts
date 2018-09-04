import { Component, OnInit } from '@angular/core';
import Store from '../../../../store.js';
import { MyDataService } from '../../providers/my_data.service';
import { Workarray } from '../../model/workarray';
import * as moment from 'moment';

const store = new Store({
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
  time: string;
  note: string;
  projectName: string;
  workarray: Array<Workarray>;

  constructor(private myDataService: MyDataService) {}

  ngOnInit() {
    this.currDate = moment(new Date());
    this.showToday = false;
    this.showYesterday = true;
    this.showNextButton = true;
    this.workarray = [];
    this.getAll();
    this.setInputField();
    this.displayProject();
    this.activeTimer();
    this.displayDate = this.currDate.format('DD MMMM YYYY');
    this.dataForYesterday();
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

  getAll() {
    this.myDataService.getData().subscribe(resp => {
      // console.log(resp);
      this.projectArray = resp;
    }, e => {
      console.log(e);
    });
  }

  setInputField() {
    this.projectName = null;
    this.note = null;
    this.time = null;
  }

  displayProject() {
    this.count = store.get('projectCount');
    for (let i = 0; i < this.count; i++) {
      // this.workarray[i] = store.get(i + this.currDate.format('YYYYMMDD'));
      this.workarray[i] = store.get(i);
    }
    // console.log(this.workarray);
    this.workarray.map(it => {
      it.displayTime = `${this.calculateSecondToDisplay(it.time)}`;
    });
  }

  calculateSecondToDisplay(second) {
    if (second == null) { second = 0; }
    const hour = Math.floor(second / 3600);
    const minute = Math.floor((second % 3600) / 36);
    return hour + ':' + minute.toString().padStart(2, '0');
  }

  calculateTimeToSecond() {
    let front;
    let back;

    if (this.time) {
      if (this.time.toString().search(':') === 1) {
        this.time = this.time.toString().replace(':', '.');
        front = Math.floor(+this.time) * 3600;
        back = +(+this.time % 1).toFixed(2) * 6000;
        return front + back;
      } else {
        front = Math.floor(+this.time) * 3600;
        back = +(+this.time % 1).toFixed(2) * 3600;
        return front + back;
      }
    }

    return 0;

  }

  filterToSaveNewTimeEntry() {
    let checkFilter = false;
    this.workarray.filter(it => it.project === this.projectName &&
      it.note === this.note && it.date === this.currDate.format('YYYYMMDD'))
      .map(it => {
        this.startAndStopTimer(it);
        checkFilter = true;
      });

    return checkFilter;
  }

  saveNewTimeEntry() {
    if (!this.filterToSaveNewTimeEntry()) {
      // Save Name and Time
      this.workarray.map((it) => {
          it.active = false;
      });

      this.count = store.get('projectCount');
      store.set(this.count, { project: this.projectName ,
          note: this.note, time: this.calculateTimeToSecond(), displayTime: '', active: true, date: this.currDate.format('YYYYMMDD')});
      store.set('projectCount', this.count += 1);
    }

    // set empty to Input Field
    this.setInputField();

    this.displayProject();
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

      // set empty to Input Field
      this.setInputField();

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
