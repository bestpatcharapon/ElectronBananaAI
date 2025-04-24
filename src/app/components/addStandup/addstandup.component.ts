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
  projectId;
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
      this.btnStartName = 'Close';
      this.titlePage = 'View Standup';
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

  setProjectSelected() {
    if (this.editTask[0]) {
      const select_project = this.projectArray.filter(it => it.id === this.editTask[2]);
      if (select_project.length !== 0) {
        this.projectName = select_project[0].name;
        this.projectId = select_project[0].id;
      }

      storage.get(AppConfig.environment + "_standup_report_" + this.editTask[1], (error, data) => {
        this.today_task = data.today_task;
        this.yesterday_task = data.yesterday_task;
        this.note = data.note;
      });

    }else if (!this.editTask[0] && this.editTask[2] != null) {
      const select_project = this.projectArray.filter(it => it.id === this.editTask[2]);
      if (select_project.length !== 0) {
        this.projectName = select_project[0].name;
        this.projectId = select_project[0].id;
      }

      if (this.projectName.toLowerCase() == "banana design" || this.projectName.toLowerCase() == "devops" || this.projectName.toLowerCase() == "tester") {
        this.loadSpecialTask();
      } else {
        this.yesterdayArray.forEach( (task) => {
          if (task.project == this.projectName) {
            this.yesterday_task += "- " + task.task + "\n" 
          }
        });

        this.todayArray.forEach( (task) => {
          if (task.project == this.projectName) {
            this.today_task += "- " + task.task + "\n" 
          }
        });
        
      }

    } else {
      const general_project = this.projectArray.filter(it => it.name === 'General');
      if (general_project.length !== 0) {
        this.projectName = general_project[0].name;
        this.projectId = general_project[0].id;
      }
    }

  }

  getProjectFromPastel() {
    const token = this.routeActiveService.userToken.value;
    this.myDataService.getProjectAndCategory(token).subscribe(resp => {
      this.projectArray = resp;
      this.projectArray.sort((n, m) => (n.name > m.name ? 1 : -1));
      this.setProjectSelected();

      this.routeActiveService.setUserProject(resp);
    }, e => {
      console.log(e);
    });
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
    this.projectId = null;
  }

  addNewTask (sendToTeams){
    const today = moment(new Date());
    const token = this.routeActiveService.userToken.value;
    const userId = this.routeActiveService.userProfile.value.id;
    const standupId = uuidv4();
    let sendObject;
    let standup = { id: standupId, note: this.note, user_id: userId,send: sendToTeams,
      yesterday_task: this.yesterday_task, today_task: this.today_task, project_id: this.projectId, standup_date:today.format('YYYY-MM-DD')
    }

    storage.setSync(AppConfig.environment + "_standup_report_" + standup.id , { id:standup.id, note: standup.note, yesterday_task: standup.yesterday_task
      ,today_task: standup.today_task,project_id: standup.project_id, standup_date: standup.standup_date
    });
    sendObject = [standup.id];

    const machineName = os.hostname();
      // synstandupData to sever
      this.myDataService.addStandupToPastel({standup:standup , project :this.projectName, machine_name:machineName},token).subscribe(data => {
        if(data['error']){
          alert('Multiple login found.\nPlease log in again');
          this.logoutService.logout();
        }
      });
      
    this.routeActiveService.changeRoute('Added');
    this.finished.emit(sendObject);
   
  }

  loadSpecialTask() {
    for (const entry of this.projectArray) {
      this.yesterdayArray.forEach( (task) => {
        if (task.project == entry.name) {
          if (task.project.toLowerCase() == this.projectName.toLowerCase()) {
            this.yesterday_task += '- [' + task.project + '] ' + task.task + ' : ' + this.calculateSecondToHours(task.time) + ' \n';
          } else {
            for (const category of entry.catagories) {
              if (this.projectName.toLowerCase() == "banana design" && task.categoryId == category.id && category.name.toLowerCase() == "design") {
                this.yesterday_task += '- [' + entry.name + '] ' + task.task + ' : ' + this.calculateSecondToHours(task.time) + ' \n';
              }
              
              if (this.projectName.toLowerCase() == "devops" && task.categoryId == category.id && category.name.toLowerCase() == "devops") {
                this.yesterday_task += '- [' + entry.name + '] ' + task.task + ' : ' + this.calculateSecondToHours(task.time) + ' \n';
              }
              
              if (this.projectName.toLowerCase() == "tester" && task.categoryId == category.id && (category.name.toLowerCase() == "testing" || category.name.toLowerCase() == "te" || category.name.toLowerCase() == "test")) {
                this.yesterday_task += '- [' + entry.name + '] ' + task.task + ' : ' + this.calculateSecondToHours(task.time) + ' \n';
              }
            }
          }
        }
      });

      this.todayArray.forEach( (task) => {
        if (task.project == entry.name) {
          if (task.project.toLowerCase() == this.projectName.toLowerCase()) {
            this.today_task += '- [' + task.project + '] ' + task.task + ' : ' + this.calculateSecondToHours(task.time) + ' \n';
          } else {
            for (const category of entry.catagories) {
              if (this.projectName.toLowerCase() == "banana design" && task.categoryId == category.id && category.name.toLowerCase() == "design") {
                this.today_task += '- [' + entry.name + '] ' + task.task + ' : ' + this.calculateSecondToHours(task.time) + ' \n';
              }
              
              if (this.projectName.toLowerCase() == "devops" && task.categoryId == category.id && category.name.toLowerCase() == "devops") {
                this.today_task += '- [' + entry.name + '] ' + task.task + ' : ' + this.calculateSecondToHours(task.time) + ' \n';
              }
              
              if (this.projectName.toLowerCase() == "tester" && task.categoryId == category.id && (category.name.toLowerCase() == "testing" || category.name.toLowerCase() == "te" || category.name.toLowerCase() == "test")) {
                this.today_task += '- [' + entry.name + '] ' + task.task + ' : ' + this.calculateSecondToHours(task.time) + ' \n';
              }
            }
          }
        }
      });
    }
  }

  calculateSecondToHours(second) {
    if (!second) { second = 0; }
    return (second / 3600).toFixed(2);
  }
  
}
