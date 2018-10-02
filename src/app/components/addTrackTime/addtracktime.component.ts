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
  @Input('selected') selected: any;
  @Output() finished: EventEmitter<any> = new EventEmitter();
  private count;

  taskName;
  displayDate;
  saveDate;
  projectName;
  projectNote;
  projectTime;
  projectArray: any;
  catagoryArray: any;
  workarray: Array<Workarray>;
  saveObject: Workarray;

  constructor(private myDataService: MyDataService, private routeActiveService: RouteActiveService) {}

  ngOnInit() {
    this.saveDate = this.currDate.format('YYYYMMDD');
    this.workarray = [];
    this.saveObject = new Workarray();
    this.setInputField();
    this.displayDate = this.currDate.format('DD MMMM YYYY');
    this.getProjectFromPastel();
  }

  setProjectSelected() {
    const general_project = this.projectArray.filter(it => it.name === 'General Project');
    if (general_project) {
      this.projectName = general_project[0].name;
      this.projectNote = general_project[0].catagories[0].name;
    }
    if (this.selected && this.selected[0]) {
      this.projectName = this.selected[0];
      this.projectNote = this.selected[1];
    }
    this.getCatagoryOfProject();
  }

  getProjectFromPastel() {
    const token = this.routeActiveService.userToken.value;
    this.myDataService.getProjectAndCatagory(token).subscribe(resp => {
      this.routeActiveService.setUserProject(resp);
      this.projectArray = resp;
      this.setProjectSelected();
    }, e => {
      console.log(e);
    });
  }

  getCatagoryOfProject() {
    if (this.projectName) {
      for (const entry of this.projectArray) {
        if (entry.name === this.projectName) {
          console.log(entry.catagories);
          this.catagoryArray = entry.catagories;
        }
      }
    }
  }

  closeTracking() {
    const sendObject = [null, [this.projectName, this.projectNote]];
    this.routeActiveService.changeRoute('Added');
    this.finished.emit(sendObject);
  }

  setInputField() {
    this.taskName = null;
    this.projectName = null;
    this.projectNote = null;
    this.projectTime = null;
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

  saveNewTimeEntry() {
      this.saveObject.project = this.projectName;
      this.saveObject.task = this.taskName;
      this.saveObject.note = this.projectNote;
      this.saveObject.time = this.calculateTimeToSecond();
      this.saveObject.displayTime = '';
      this.saveObject.active = true;
      this.saveObject.date = this.saveDate;
      this.routeActiveService.changeRoute('Added');
      const sendObject = [this.saveObject, [this.projectName, this.projectNote]];
      this.finished.emit(sendObject);
  }
}
