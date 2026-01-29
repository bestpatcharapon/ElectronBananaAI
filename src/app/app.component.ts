import { Component } from '@angular/core';
import { ElectronService } from './providers/electron.service';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig } from '../environments/environment';
import { MyDataService } from './providers/my_data.service';
import { RouteActiveService } from './route-active.service';
import { LogoutServiceService } from './logout-service.service';
import { Router } from '@angular/router';
import { TimeEntry } from './model/timeentry';
import { Task } from './model/task';
import storage from 'electron-json-storage';
import * as moment from 'moment';

const { ipcRenderer, remote } = require( "electron" );
const syncTime = 300000; // millisecond = 5 minute
const os = require('os');

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  providers: [ MyDataService ]
})
export class AppComponent {
  showHeaderMenu: boolean;
  showFooterMenu: boolean;
  showAlertIdleTime: boolean;
  getIdleTime: number;
  showIdleTime: string;
  idleTimeLimited: number;
  idleTimeStatus: boolean;

  constructor(private router: Router, public electronService: ElectronService,
    private translate: TranslateService, private routeActiveService: RouteActiveService, private myDataService: MyDataService,private logoutService:LogoutServiceService) {

    translate.setDefaultLang('en');
    console.log('AppConfig', AppConfig);

    if (electronService.isElectron()) {
      console.log('Mode electron');
      console.log('Electron ipcRenderer', electronService.ipcRenderer);
      console.log('NodeJS childProcess', electronService.childProcess);
    } else {
      console.log('Mode web');
    }

    this.routeActiveService.routeActived.subscribe(resp => {
        if (resp === 'isStartTrackingPage') {
          this.showFooterMenu = false;
          this.showHeaderMenu = false;
        } else if (resp === 'isStandupPage') {
          this.showFooterMenu = false;
          this.showHeaderMenu = false;
        } else if (resp === 'Login') {
          this.showHeaderMenu = false;
          this.showFooterMenu = false;
          this.router.navigate(['']);
        } else if (resp === 'Changelog') {
          this.showFooterMenu = false;
          this.showHeaderMenu = false;
        } else if (resp === 'About') {
          this.showHeaderMenu = true;
          this.showFooterMenu = false;
        } else if (resp === 'Share') {
          this.showHeaderMenu = false;
          this.showFooterMenu = false;
        } else if (resp === 'Setting') {
          this.showHeaderMenu = true;
          this.showFooterMenu = false;
        } else if (resp === 'Notify') {
          this.showHeaderMenu = true;
          this.showFooterMenu = false;
        } else if (resp === 'Assistant') {
          this.showHeaderMenu = true;
          this.showFooterMenu = false;
          this.router.navigate(['assistant']);
        } else if (resp === 'today-task') {
          this.showHeaderMenu = true;
          this.showFooterMenu = false;
          this.router.navigate(['today-task']);
        } else if (resp === 'last-week-task') {
          this.showHeaderMenu = true;
          this.showFooterMenu = false;
          this.router.navigate(['last-week-task']);
        } else if (resp === 'leave-plan') {
          this.showHeaderMenu = true;
          this.showFooterMenu = false;
          this.router.navigate(['leave-plan']);
        } else if (resp === 'leave-status') {
          this.showHeaderMenu = true;
          this.showFooterMenu = false;
          this.router.navigate(['leave-status']);
        } else {
          this.showHeaderMenu = true;
          this.showFooterMenu = true;
          this.router.navigate(['mainapp']);
        }
      });
  }

  ngOnInit() {
    this.checkIdleTime();

    setInterval(() => {
      this.syncTaskToPastel();
    }, syncTime)

    ipcRenderer.on('app-close', () => {
      // Sync Task Before Quit Apps
      this.syncTaskToPastel();

      setTimeout(function() { ipcRenderer.send('closed'); }, 2000);
    });
  }

  checkIdleTime() {
    let idleLoop: any;
    this.getIdleTime = remote.getGlobal('countIdleTime');

    ipcRenderer.send("setDetectTime", this.routeActiveService.idleTimeLimited.value);
    ipcRenderer.send("setStatus", this.routeActiveService.idleTimeStatus.value);

    this.routeActiveService.idleTimeStatus.subscribe(status => {
      clearInterval(idleLoop);
      if (status) {
        idleLoop = setInterval(() => {
          if (remote.getGlobal('idleStatus') && this.routeActiveService.currentTrackingStatus.value && this.routeActiveService.routeActived.value != 'Login') {
            this.getIdleTime = remote.getGlobal('countIdleTime');
            this.showAlertIdleTime = true;

            if ((this.getIdleTime / 60) >= 60) {
              this.showIdleTime = (this.getIdleTime / 3600).toFixed(2) + " hours";
            } else {
              this.showIdleTime = (this.getIdleTime / 60).toFixed(2) + " minutes";
            }

          } 
        }, 1000)
      }
    });
  }

  optionalIdleTime(choice) {
    this.routeActiveService.choiceIdleTime(choice);
    this.showAlertIdleTime = false;
  }

  syncTaskToPastel() {
    const token = this.routeActiveService.userToken.value;
    const month_check = moment().utc().add(-1, 'months').format('YYYYMMDD');
    const taskArray: Task[] = [];
    const timeEntryArray: TimeEntry[] = [];

    if (token) {
      storage.getAll((error, data) => {
        const keys = Object.keys(data);
        keys.forEach(key => {
          if (data[key].category_id && moment(data[key].count_date).isAfter(month_check)) { // filter only task in range (1 month - today)
            const createTask = new Task();
            createTask.id = data[key].id;
            createTask.name = data[key].name;
            createTask.user_id = data[key].user_id;
            createTask.category_id = data[key].category_id;
            createTask.count_date = data[key].count_date;
            createTask.is_OT = data[key].is_OT;
            createTask.duration_in_minutes = data[key].duration_in_minutes; // second
            taskArray.push(createTask);
          } else if (data[key].started_at && data[key].stopped_at) { // if data is TimeEntry and stopped_at !== null
            const createTimeEntry = new TimeEntry();
            createTimeEntry.id = data.id;
            createTimeEntry.started_at = data.started_at;
            createTimeEntry.stopped_at = data.stopped_at;
            createTimeEntry.task_id = data.task_id;
            createTimeEntry.machine_name = data.machine_name;
            timeEntryArray.push(createTimeEntry);
          }
        });

        this.filterTimeEntryToSync(taskArray, timeEntryArray, token);

      });
    }
  }

  filterTimeEntryToSync(taskArray, timeEntryArray, token) {
    const timeEntryFilter: TimeEntry[] = [];
    const machineName = os.hostname();
    // Filter TimeEntry that match with Task Array
    timeEntryArray.forEach( (index) => {
      const checkTimeEntry = taskArray.find(t => t.id === index.task_id);
      if (checkTimeEntry) {
        const createTimeEntry = new TimeEntry();
        createTimeEntry.id = index.id;
        createTimeEntry.started_at = index.started_at;
        createTimeEntry.stopped_at = index.stopped_at;
        createTimeEntry.task_id = index.task_id;
        createTimeEntry.machine_name = index.machine_name;
        timeEntryFilter.push(createTimeEntry);
      }
    });

    // Push Task and TimeEntry to Pastel
    const month_check = moment().utc().add(-1, 'months');
    this.myDataService.syncTaskToPastel(token, taskArray, timeEntryFilter, machineName, moment(new Date()).utc(), month_check)
      .subscribe(resp => {
        if(resp['error']){
          alert('Multiple login found.\nPlease log in again');
          this.logoutService.logout();
        }
      });
  }

}
