import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../route-active.service';
import { LogoutServiceService } from '../../logout-service.service';
import { MyDataService } from '../../providers/my_data.service';
import * as $ from 'jquery';
import { TimeEntry } from '../../model/timeentry';
import { Task } from '../../model/task';
import * as moment from 'moment';
import storage from 'electron-json-storage';
import { SandclockService } from '../../providers/sandcloock.service';
import { AppConfig } from '../../../environments/environment';
const os = require('os');
const ical = require('node-ical');

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  providers: [ MyDataService,SandclockService ]
})
export class HeaderComponent implements OnInit {
  hideAddBtn: boolean;
  timeEntryArray: TimeEntry[];
  firstName: string;
  lastName: string;
  email: string;
  notify_num: number;
  title: string;

  constructor(private myDataService: MyDataService, private sandclockService: SandclockService, private routeActiveService: RouteActiveService, private logoutService:LogoutServiceService) { 
    this.routeActiveService.userProfile.subscribe(resp => {
      this.firstName = this.routeActiveService.userProfile.value.first_name;
      this.lastName = this.routeActiveService.userProfile.value.last_name;
      this.email = this.routeActiveService.userProfile.value.email;
    });
  }

  ngOnInit() {
    $(document).ready(function() {
      $('#menu').click(function() {
        document.getElementById('side_nav').style.width = '300px';
      });

      $('#closebtn').click(function() {
        document.getElementById('side_nav').style.width = '0';
      });
      
    });

    this.timeEntryArray = [];
    this.hideAddBtn = false;

    this.routeActiveService.routeActived.subscribe(route => {
      if (route == 'Setting') {
        this.title = "Setting";
        this.hideAddBtn = true;
      }else if (route == 'Notify') {
        this.title = "Notification";
        this.hideAddBtn = true;
      }else if (route == 'About') {
        this.title = "About";
        this.hideAddBtn = true;
      }else if (route == 'Assistant') {
        this.title = "SandClock Assistant";
        this.hideAddBtn = true;
      }else if (route == 'today-task') {
        this.title = "SandClock Assistant";
        this.hideAddBtn = true;
      }else if (route == 'last-week-task') {
        this.title = "SandClock Assistant";
        this.hideAddBtn = true;
      }else if (route == 'leave-plan') {
        this.title = "SandClock Assistant";
        this.hideAddBtn = true;
      }else if (route == 'leave-status') {
        this.title = "SandClock Assistant";
        this.hideAddBtn = true;
      }else {
        this.title = "SandClock";
        this.hideAddBtn = false;
      }
    });
    
    setInterval(() => {
      this.refreshMetadata();
    }, (1000 * 60 * 60)) //interval every 1 hours

    
    setInterval(() => {
      this.refreshNotify();
    }, (2000)) //interval every 2 secs
  }

  setIsStartTracking() {
    this.routeActiveService.changeRoute('isStartTrackingPage');
  }

  sandclock() {
    document.getElementById('side_nav').style.width = '0';
    this.routeActiveService.changeRoute('Main');
  }

  changeLog() {
    this.refreshMetadata();
    document.getElementById('side_nav').style.width = '0';
    this.routeActiveService.changeRoute('About');
  }

  setting() {
    document.getElementById('side_nav').style.width = '0';
    this.routeActiveService.changeRoute('Setting'); 
  }

  notify(){
    document.getElementById('side_nav').style.width = '0';
    this.routeActiveService.changeRoute('Notify'); 
  }

  pushToTimeEntryArray(data) {
    const createTimeEntry = new TimeEntry();
    createTimeEntry.id = data.id;
    createTimeEntry.started_at = data.started_at;
    createTimeEntry.stopped_at = data.stopped_at;
    createTimeEntry.task_id = data.task_id;
    createTimeEntry.machine_name = data.machine_name;
    this.timeEntryArray.push(createTimeEntry);
  }

  fillterTaskToSync() {
    const month_check = moment().utc().add(-1, 'months').format('YYYYMMDD');
    const task: Task[] = [];

    storage.getAll((error, data) => {
      const keys = Object.keys(data);
      keys.forEach(key => {
        if (data[key].category_id && moment(data[key].count_date).isAfter(month_check)) {
          const createTask = new Task();
          createTask.id = data[key].id;
          createTask.name = data[key].name;
          createTask.user_id = data[key].user_id;
          createTask.category_id = data[key].category_id;
          createTask.count_date = data[key].count_date;
          createTask.duration_in_minutes = data[key].duration_in_minutes; // second
          task.push(createTask);
        } else if (data[key].started_at && data[key].stopped_at) {
          this.pushToTimeEntryArray(data[key]);
        }
      });
      this.filterTimeEntryToSync(task);
    });
  }

  filterTimeEntryToSync(task) {
    const token = this.routeActiveService.userToken.value;
    const timeEntry: TimeEntry[] = [];
    const machineName = os.hostname();
    this.timeEntryArray.forEach( (index) => {
      const checkTimeEntry = task.find(t => t.id === index.task_id);
      if (checkTimeEntry) {
        const createTimeEntry = new TimeEntry();
        createTimeEntry.id = index.id;
        createTimeEntry.started_at = index.started_at;
        createTimeEntry.stopped_at = index.stopped_at;
        createTimeEntry.task_id = index.task_id;
        createTimeEntry.machine_name = index.machine_name;
        timeEntry.push(createTimeEntry);
      }
    });

    const month_check = moment().utc().add(-1, 'months');
    this.myDataService.syncTaskToPastel(token, task, timeEntry, machineName, moment(new Date()), month_check).subscribe(resp => {
      if(resp['error']){
        alert('Multiple login found.\nPlease log in again')
        storage.clear( (error) => {
          if (error) throw error;
        });
        this.logoutService.logout();
      }
    });
    this.clearTaskData();
    this.logoutService.logout();
  }

  clearTaskData(){
    storage.getAll((error, data) => {
      const keys = Object.keys(data);
      keys.forEach(key => {
        if(!data[key].email){
          storage.remove(key, function(error) {
            if (error) throw error;
          });
        }
      });
    });

  }

  async refreshMetadata (){
    this.sandclockService.refreshMetadata();
  }

  refreshNotify() {
    let notify_array = [];
    let notifyStorage = window.localStorage.getItem(AppConfig.environment + "notify");
    if (notifyStorage != null) {
      notify_array = JSON.parse(notifyStorage);
    }

    this.notify_num = notify_array.length;
  }

  
  closePage() {
    this.routeActiveService.changeRoute('');
  }

}
