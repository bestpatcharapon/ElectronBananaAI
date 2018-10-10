import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import Store from '../../../../store.js';
import { Workarray } from '../../model/workarray';
import { MyDataService } from '../../providers/my_data.service';
import { RouteActiveService } from '../../route-active.service';
import storage from 'electron-json-storage';
import uuidv4 from 'uuid/v4';
import * as moment from 'moment';

const os = require('os');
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
  categoryId;
  projectTime;
  projectArray: any;
  categoryArray: any;
  workarray: Array<Workarray>;
  saveObject: Workarray;
  btnStartName;

  constructor(private myDataService: MyDataService, private routeActiveService: RouteActiveService) {}

  ngOnInit() {
    this.saveDate = this.currDate.format('YYYYMMDD');
    this.workarray = [];
    this.saveObject = new Workarray();
    this.setInputField();
    this.displayDate = this.currDate.format('DD MMMM YYYY');
    this.getProjectFromPastel();
    this.btnStartName = 'Start';
  }

  setProjectSelected() {
    const general_project = this.projectArray.filter(it => it.name === 'General Project');
    if (general_project) {
      this.projectName = general_project[0].name;
      this.categoryId = general_project[0].catagories[0].id;
    }
    if (this.selected && this.selected[0]) {
      this.projectName = this.selected[0];
      this.categoryId = this.selected[1];
    }
    this.getCategoryOfProject();
  }

  getProjectFromPastel() {
    const token = this.routeActiveService.userToken.value;
    this.myDataService.getProjectAndCategory(token).subscribe(resp => {
      this.routeActiveService.setUserProject(resp);
      this.projectArray = resp;
      this.setProjectSelected();
    }, e => {
      console.log(e);
    });
  }

  getCategoryOfProject() {
    if (this.projectName) {
      for (const entry of this.projectArray) {
        if (entry.name === this.projectName) {
          console.log(entry.catagories);
          this.categoryArray = entry.catagories;
        }
      }
    }
  }

  changeBtnName() {
    if (this.projectTime) {
      this.btnStartName = 'Save';
    } else {
      this.btnStartName = 'Start';
    }
  }

  closeTracking() {
    const sendObject = [null, null, [this.projectName, this.categoryId]];
    this.routeActiveService.changeRoute('Added');
    this.finished.emit(sendObject);
  }

  setInputField() {
    this.taskName = null;
    this.projectName = null;
    this.categoryId = null;
    this.projectTime = null;
  }

  calculateTimeToMinute() {
    let front;
    let back;

    if (this.projectTime) {
      if (this.projectTime.toString().search(':') === 1) {
        this.projectTime = this.projectTime.toString().replace(':', '.');
        front = Math.floor(+this.projectTime) * 60;
        back = +(+this.projectTime % 1).toFixed(2) * 100;
        return front + back;
      } else {
        front = Math.floor(+this.projectTime) * 60;
        back = +(+this.projectTime % 1).toFixed(2) * 60;
        return front + back;
      }
    }
    return 0;
  }

  saveNewTimeEntry() {
    const userId = this.routeActiveService.userToken.value.id;
    const taskId = uuidv4();
    const timeEntrieId = uuidv4();
    storage.set(taskId, { id: taskId, name: this.taskName, user_id: userId,
      category_id: this.categoryId, count_date: this.saveDate, duration_in_minutes: this.calculateTimeToMinute()});

    this.routeActiveService.changeRoute('Added');
    let sendObject;
    if (this.projectTime) {
      sendObject = [taskId, null, [this.projectName, this.categoryId]];
    } else {
      storage.set(timeEntrieId, { id: timeEntrieId, started_at: moment.utc().format(), stopped_at: null,
        task_id: taskId, machine_name: os.hostname()});
      sendObject = [taskId, timeEntrieId, [this.projectName, this.categoryId]];
    }

    this.finished.emit(sendObject);
  }
}
