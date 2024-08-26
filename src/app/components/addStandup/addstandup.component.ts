import { NgbDatepickerConfig, NgbCalendar, NgbDate, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { MyDataService } from '../../providers/my_data.service';
import { RouteActiveService } from '../../route-active.service';
import { LogoutServiceService } from '../../logout-service.service';
import * as moment from 'moment';
import storage from 'electron-json-storage';
import uuidv4 from 'uuid/v4';

const os = require('os');

@Component({
  selector: 'app-add-standup',
  templateUrl: './addstandup.component.html',
  styleUrls: ['./addstandup.component.scss'],
  providers: [ MyDataService, NgbDatepickerConfig ]
})
export class AddStandupComponent implements OnInit {
  @Input('date') currDate: any;
  @Input('selected') selected: any;
  @Input('todayArray') todayArray: any;
  @Input('yesterdayArray') yesterdayArray: any;
  @Input('edit') editTask: any;
  @Output() finished: EventEmitter<any> = new EventEmitter();

  model: NgbDateStruct;
  yesterday_task;
  today_task;
  note;
  displayDate;
  saveDate;
  projectName;
  projectArray: any;
  categoryArray: any;
  btnStartName;
  showCalendar: boolean;
  titlePage;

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
    this.saveDate = this.currDate.format('YYYYMMDD');
    this.setInputField();
    this.displayDate = this.currDate.format('DD MMMM YYYY');
    if (this.editTask[0]) {
      this.btnStartName = 'Send';
      this.titlePage = 'Edit Standup';
    } else {
      this.btnStartName = 'Send';
      this.titlePage = 'Add Standup';
    }
    this.getProjectFromPastel();
    this.showCalendar = false;
    this.today_task = "";
    this.yesterday_task = "";
    this.note = "";
  }

  editDate() {
    if (this.editTask[0]) { this.showCalendar = !this.showCalendar; }
  }

  onDateSelection(date) {
    const today = moment(new Date());
    this.currDate.set({'year': date.year, 'month': date.month - 1, 'date': date.day});
    this.displayDate = this.currDate.format('DD MMMM YYYY');
    this.saveDate = this.currDate.format('YYYYMMDD');
    this.showCalendar = false;
  }

  editTaskSelected() {
      storage.get("standup_report_" + this.editTask[1], (error, data) => {
        const select_project = this.projectArray.filter(it => it.id === this.editTask[2]);
        this.projectName = select_project[0].name;
        this.yesterday_task = data.yesterday_task;
        this.today_task = data.today_task;
        this.note = data.note;
      });
  }

  setProjectSelected() {
    if (this.editTask && this.editTask.length > 2) {
      const select_project = this.projectArray.filter(it => it.id === this.editTask[2]);
      if (select_project.length !== 0) {
        this.projectName = select_project[0].name;
      }
    }else {
      const general_project = this.projectArray.filter(it => it.name === 'General');
      if (general_project.length !== 0) {
        this.projectName = general_project[0].name;
      }
    }

    this.todayArray.forEach( (task) => {
      if (task.project == this.projectName) {
        this.today_task += "-" + task.task + "\n" 
      }
    });
    
    this.yesterdayArray.forEach( (task) => {
      if (task.project == this.projectName) {
        this.yesterday_task += "-" + task.task + "\n" 
      }
    });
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

  closeStanding() {
    const sendObject = [null, null, [this.projectName, null, false]];
    this.routeActiveService.changeRoute('Added');
    this.finished.emit(sendObject);
  }

  setInputField() {
    this.yesterday_task = null;
    this.today_task = null;
    this.note = null;
    this.projectName = null;
  }

  addNewTask (){
    // const token = this.routeActiveService.userToken.value;
    // const userId = this.routeActiveService.userProfile.value.id;
    // let sendObject;
    // let task = { id: '', name: this.taskName, user_id: userId,
    //   category_id: this.categoryId, count_date: this.saveDate, duration_in_minutes: this.calculateTimeToMinute()
    // }
    // if (this.editTask[0]) {
    //   const taskId =  this.editTask[1]
    //   task['id'] = taskId;
    //   storage.setSync(taskId, task);
    //   sendObject = [this.editTask[1], null, [this.projectName, this.categoryId, this.editTask[0]]];
    // } else {
    //   const taskId = uuidv4();
    //   const timeEntrieId = uuidv4();
    //   task['id'] = taskId;
    //   storage.setSync(taskId, task);
    //   if (this.projectTime) {
    //     sendObject = [taskId, null, [this.projectName, this.categoryId, this.editTask[0]]];
    //   } else {
    //     storage.setSync(timeEntrieId, { id: timeEntrieId, started_at: moment.utc().format(), stopped_at: null,
    //       task_id: taskId, machine_name: os.hostname()});
    //     sendObject = [taskId, timeEntrieId, [this.projectName, this.categoryId, this.editTask[0]]];
    //   }
    // }

    // if (task['id']){
    //   const machineName = os.hostname();
    //     // syntaskData to sever
    //     this.myDataService.addTaskToPastel({task:task , project :this.projectName, machine_name:machineName},token).subscribe(data => {
    //       if(data['error']){
    //         alert('Multiple login found.\nPlease log in again');
    //         this.logoutService.logout();
    //       }
    //     });
    // }
    // this.routeActiveService.changeRoute('Added');
    // this.finished.emit(sendObject);
   
  }
  
}
