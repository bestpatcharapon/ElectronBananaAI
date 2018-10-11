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
  @Input('edit') editTask: any;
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
  btnStartName;

  constructor(private myDataService: MyDataService, private routeActiveService: RouteActiveService) {}

  ngOnInit() {
    this.saveDate = this.currDate.format('YYYYMMDD');
    this.setInputField();
    this.displayDate = this.currDate.format('DD MMMM YYYY');
    if (this.editTask[0]) {
      this.btnStartName = 'Save';
    } else {
      this.btnStartName = 'Start';
    }
    this.getProjectFromPastel();
  }

  editTaskSelected() {
    storage.get(this.editTask[1], (error, data) => {
      this.projectName = this.getProjectFromCategory(data.category_id);
      this.categoryId = data.category_id;
      this.taskName = data.name;
      this.projectTime = this.calculateMinuteToDisplay(data.duration_in_minutes);
      this.getCategoryOfProject();
    });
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
      this.projectArray = resp;
      if (this.editTask[0]) {
        this.editTaskSelected();
      } else {
        this.setProjectSelected();
      }
      this.routeActiveService.setUserProject(resp);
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

  getProjectFromCategory(categoryId) {
    for (const project of this.projectArray) {
      for (const category of project.catagories) {
        if (+categoryId === +category.id) {
          return project.name;
        }
      }
    }
  }

  calculateMinuteToDisplay(time) {
    if (time == null) { time = 0; }
    const hour = Math.floor(time / 60).toString();
    const minute = Math.floor((time % 60) * 1.66).toString();
    return hour + '.' + minute.padStart(2, '0');
  }

  changeBtnName() {
    if (!this.editTask[0]) {
      if (this.projectTime) {
        this.btnStartName = 'Save';
      } else {
        this.btnStartName = 'Start';
      }
    }
  }

  closeTracking() {
    const sendObject = [null, null, [this.projectName, this.categoryId, this.editTask[0]]];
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
    let sendObject;
    const userId = this.routeActiveService.userToken.value.id;
    if (this.editTask[0]) {
      storage.set(this.editTask[1], { id: this.editTask[1], name: this.taskName, user_id: userId,
        category_id: this.categoryId, count_date: this.saveDate, duration_in_minutes: this.calculateTimeToMinute()});

      sendObject = [this.editTask[1], null, [this.projectName, this.categoryId, this.editTask[0]]];
    } else {
      const taskId = uuidv4();
      const timeEntrieId = uuidv4();
      storage.set(taskId, { id: taskId, name: this.taskName, user_id: userId,
        category_id: this.categoryId, count_date: this.saveDate, duration_in_minutes: this.calculateTimeToMinute()});

      if (this.projectTime) {
        sendObject = [taskId, null, [this.projectName, this.categoryId, this.editTask[0]]];
      } else {
        storage.set(timeEntrieId, { id: timeEntrieId, started_at: moment.utc().format(), stopped_at: null,
          task_id: taskId, machine_name: os.hostname()});
        sendObject = [taskId, timeEntrieId, [this.projectName, this.categoryId, this.editTask[0]]];
      }
    }
    this.routeActiveService.changeRoute('Added');
    this.finished.emit(sendObject);
  }
}
