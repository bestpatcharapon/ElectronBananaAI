import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import Store from '../../../../store.js';
import { Workarray } from '../../model/workarray';
import { MyDataService } from '../../providers/my_data.service';
import { RouteActiveService } from '../../route-active.service';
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
  @Output() finished: EventEmitter<boolean> = new EventEmitter();
  private count;

  taskName;
  displayDate;
  saveDate;
  projectName;
  projectNote;
  projectTime;
  projectArray: any;
  workarray: Array<Workarray>;

  constructor(private myDataService: MyDataService, private routeActiveService: RouteActiveService) {}

  ngOnInit() {
    this.saveDate = this.currDate.format('YYYYMMDD');
    this.workarray = [];
    this.setInputField();
    this.getPastelProject();
    this.displayDate = this.currDate.format('DD MMMM YYYY');
  }

  setIsStartTracking() {
    // console.log(this.myDataService.newRoute);
    this.routeActiveService.changeRoute('Added');
    this.finished.emit(true);
  }

  setInputField() {
    this.taskName = null;
    this.projectName = null;
    this.projectNote = null;
    this.projectTime = null;
  }

  getPastelProject() {
    this.myDataService.getData().subscribe(resp => {
      this.projectArray = resp;
    }, e => {
      console.log(e);
    });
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
    let checkDuplicate;
    this.count = store.get('projectCount');
    for (let i = 0; i < this.count; i++) {
      checkDuplicate = store.get(i);
      if (checkDuplicate.project === this.projectName &&
        checkDuplicate.note === this.projectNote && checkDuplicate.date === this.saveDate) {
          checkFilter = true;
          store.set(i, { project: checkDuplicate.project, task: checkDuplicate.task,
            note: checkDuplicate.note, time: this.calculateTimeToSecond(), displayTime: '', active: true, date: checkDuplicate.date});
      } else {
        store.set(i, { project: checkDuplicate.project, task: checkDuplicate.task,
            note: checkDuplicate.note, time: checkDuplicate.time, displayTime: '', active: false, date: checkDuplicate.date});
      }
    }

    return checkFilter;
  }

  saveNewTimeEntry() {
    if (!this.filterToSaveNewTimeEntry()) {
      // Save Name and Time
      this.count = store.get('projectCount');
      store.set(this.count, { project: this.projectName, task: this.taskName,
        note: this.projectNote, time: this.calculateTimeToSecond(), displayTime: '', active: true, date: this.saveDate});
      store.set('projectCount', this.count += 1);
    }

    this.setIsStartTracking();
  }


}
