import { NgbDatepickerConfig, NgbCalendar, NgbDate, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { MyDataService } from '../../providers/my_data.service';
import { RouteActiveService } from '../../route-active.service';
import { LogoutServiceService } from '../../logout-service.service';
import * as moment from 'moment';
import storage from 'electron-json-storage';
import uuidv4 from 'uuid/v4';
import { AppConfig } from '../../../environments/environment';

const os = require('os');

@Component({
  selector: 'app-add-track',
  templateUrl: './addtracktime.component.html',
  styleUrls: ['./addtracktime.component.scss'],
  providers: [ MyDataService, NgbDatepickerConfig ]
})
export class AddTrackTimeComponent implements OnInit {
  @Input('date') currDate: any;
  @Input('selected') selected: any;
  @Input('edit') editTask: any;
  @Output() finished: EventEmitter<any> = new EventEmitter();

  model: NgbDateStruct;
  taskName;
  displayDate;
  saveDate;
  projectName;
  categoryId;
  projectTime;
  projectArray: any;
  categoryArray: any;
  btnStartName;
  showCalendar: boolean;
  titlePage;
  is_OT: boolean;
  holidayArray: any[];

  constructor(private myDataService: MyDataService, private routeActiveService: RouteActiveService,
    config: NgbDatepickerConfig, calendar: NgbCalendar, private logoutService:LogoutServiceService) {
    const maxDay = +moment(new Date()).format('D');
    const maxMonth = +moment(new Date()).format('M');
    const maxYear = +moment(new Date()).format('YYYY');
    config.minDate = {year: 1900, month: 1, day: 1};
    config.maxDate = {year: maxYear, month: maxMonth, day: maxDay};
    config.outsideDays = 'hidden';
  }

  ngOnInit() {
    this.model = {year: +this.currDate.format('YYYY'), month: +this.currDate.format('M'), day: +this.currDate.format('D')};
    this.holidayArray = [];
    storage.get(AppConfig.environment + "_holiday" , (error, data) => {
      data.forEach( (date) => {
        this.holidayArray.push(date.substring(0, 10));
      });

      this.saveDate = this.currDate.format('YYYYMMDD');
      this.setInputField();
      this.displayDate = this.currDate.format('DD MMMM YYYY');
      if (this.editTask[0]) {
        this.btnStartName = 'Save';
        this.titlePage = 'Edit Task';
      } else {
        this.btnStartName = 'Start';
        this.titlePage = 'Start Track Time';
      }
      this.getProjectFromPastel();
      this.showCalendar = false;
    });
  }

  editDate() {
    this.showCalendar = !this.showCalendar;
  }

  onDateSelection(date) {
    this.currDate.set({'year': date.year, 'month': date.month - 1, 'date': date.day});
    this.displayDate = this.currDate.format('DD MMMM YYYY');
    this.saveDate = this.currDate.format('YYYYMMDD');
    this.showCalendar = false;
  }

  editTaskSelected() {
    storage.get(AppConfig.environment + this.editTask[1], (error, data) => {
      this.projectName = this.getProjectFromCategory(data.category_id);
      this.categoryId = data.category_id;
      this.taskName = data.name;
      this.is_OT = data.is_OT;
      this.projectTime = this.calculateMinuteToDisplay(data.duration_in_minutes);
      this.getCategoryOfProject();

    });
  }

  setProjectSelected() {
    const general_project = this.projectArray.filter(it => it.name === 'General');
    if (general_project.length !== 0) {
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
      this.projectArray.sort((n, m) => (n.name > m.name ? 1 : -1));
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
          this.categoryArray = entry.catagories;
          this.categoryArray.sort((n, m) => (n.name > m.name ? 1 : -1));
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
    if (!time) { time = 0; }
    return ((time * 60) / 3600).toFixed(2);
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
    const sendObject = [null, null, [this.projectName, this.categoryId, false]];
    this.routeActiveService.changeRoute('Added');
    this.finished.emit(sendObject);
  }

  setInputField() {
    this.taskName = null;
    this.projectName = null;
    this.categoryId = null;
    this.projectTime = null;
    this.is_OT = (this.holidayArray.some(t => t === this.currDate.format('YYYY-MM-DD')) || this.currDate.format('dddd') == "Saturday" || this.currDate.format('dddd') == "Sunday");
  }

  calculateTimeToMinute() {
    let front;
    let back;

    if (this.projectTime) {
      if (this.projectTime.toString().search(':') === 1) {
        this.projectTime = this.projectTime.toString().replace(':', '.');
        front = Math.floor(+this.projectTime) * 60;
        back = +((+this.projectTime % 1) * 100).toFixed(2);
        return front + back;
      } else {
        front = Math.floor(+this.projectTime) * 60;
        back = +((+this.projectTime % 1) * 60).toFixed(2);
        return front + back;
      }
    }
    return 0;
  }

  addNewTask (){
    const token = this.routeActiveService.userToken.value;
    const userId = this.routeActiveService.userProfile.value.id;

    let ot = this.is_OT;
    if (this.is_OT == undefined)
    {
      ot = false;
    }

    if(this.is_OT == true && !this.taskName.startsWith("[OT] ")) {
      this.taskName = "[OT] " + this.taskName;
    }

    let sendObject;
    let task = { id: '', name: this.taskName, user_id: userId,
      category_id: this.categoryId, count_date: this.saveDate, duration_in_minutes: this.calculateTimeToMinute(), is_OT: ot
    }
    if (this.editTask[0]) {
      const taskId =  this.editTask[1]
      task['id'] = taskId;
      storage.setSync(AppConfig.environment + taskId, task);
      sendObject = [this.editTask[1], null, [this.projectName, this.categoryId, this.editTask[0]]];
    } else {
      const taskId = uuidv4();
      const timeEntrieId = uuidv4();
      task['id'] = taskId;
      storage.setSync(AppConfig.environment + taskId, task);
      if (this.projectTime) {
        sendObject = [taskId, null, [this.projectName, this.categoryId, this.editTask[0]]];
      } else {
        storage.setSync(AppConfig.environment + timeEntrieId, { id: timeEntrieId, started_at: moment.utc().format(), stopped_at: null,
          task_id: taskId, machine_name: os.hostname()});
        sendObject = [taskId, timeEntrieId, [this.projectName, this.categoryId, this.editTask[0]]];
      }
    }

    if (task['id']){
      const machineName = os.hostname();
        // syntaskData to sever
        this.myDataService.addTaskToPastel({task:task , project :this.projectName, machine_name:machineName},token).subscribe(data => {
          if(data['error']){
            alert('Multiple login found.\nPlease log in again');
            this.logoutService.logout();
          }
        });
    }
    this.routeActiveService.changeRoute('Added');
    this.finished.emit(sendObject);
   
  }
  
}
