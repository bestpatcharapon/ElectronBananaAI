import { Component, OnInit, Input } from '@angular/core';
import Store from '../../../../store.js';
import { Workarray } from '../../model/workarray';
import { MyDataService } from '../../providers/my_data.service';
import * as moment from 'moment';

const store = new Store({
  configName: 'projectTimer',
  defaults: { projectCount: 0 }
});

@Component({
  selector: 'app-add-track',
  templateUrl: './addtracktime.component.html',
  styleUrls: ['./addtracktime.component.scss'],
  providers: [ MyDataService ]
})
export class AddTrackTimeComponent implements OnInit {
  @Input('date') currDate: any;
  private count;

  taskName;
  displayDate;
  projectName;
  projectNote;
  projectTime;
  projectArray: any;
  workarray: Array<Workarray>;

  constructor(private myDataService: MyDataService) {}

  ngOnInit() {
    this.workarray = [];
    this.setInputField();
    this.getPastelProject();
    this.displayProject();
    this.displayDate = this.currDate.format('DD MMMM YYYY');
    console.log(this.currDate);
  }

  // setIsStartTracking() {
  //   // console.log(this.myDataService.newRoute);
  //   this.myDataService.changeRoute(' ');
  //   // console.log(this.myDataService.newRoute);
  // }

  setInputField() {
    this.taskName = null;
    this.projectName = null;
    this.projectNote = null;
    this.projectTime = null;
  }

  getPastelProject() {
    this.myDataService.getData().subscribe(resp => {
      console.log(resp);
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
  }

  calculateTimeToSecond() {
    let front;
    let back;

    if (this.projectTime) {
      if (this.projectTime.toString().search(':') === 1) {
        this.projectTime = this.projectTime.toString().replace(':', '.');
        front = Math.floor(+this.projectTime) * 3600;
        back = +(+this.projectTime % 1).toFixed(2) * 6000;
        return front + back;
      } else {
        front = Math.floor(+this.projectTime) * 3600;
        back = +(+this.projectTime % 1).toFixed(2) * 3600;
        return front + back;
      }
    }

    return 0;

  }

  filterToSaveNewTimeEntry() {
    let checkFilter = false;
    this.workarray.filter(it => it.project === this.projectName &&
      it.note === this.projectNote && it.date === this.currDate.format('YYYYMMDD'))
      .map(it => {
        // this.startAndStopTimer(it);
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
        note: this.projectNote, time: this.calculateTimeToSecond(), displayTime: '', active: true, date: this.currDate.format('YYYYMMDD')});
      store.set('projectCount', this.count += 1);
    }

    // set empty to Input Field
    this.setInputField();

  }

  // calculateTimeToSecond() {
  //   let front;
  //   let back;

  //   if (this.time) {
  //     if (this.time.toString().search(':') === 1) {
  //       this.time = this.time.toString().replace(':', '.');
  //       front = Math.floor(+this.time) * 3600;
  //       back = +(+this.time % 1).toFixed(2) * 6000;
  //       return front + back;
  //     } else {
  //       front = Math.floor(+this.time) * 3600;
  //       back = +(+this.time % 1).toFixed(2) * 3600;
  //       return front + back;
  //     }
  //   }

  //   return 0;

  // }




}
