import { User } from '../../model/user';
import { RouteActiveService } from '../../route-active.service';
import { MyDataService } from '../../providers/my_data.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TimeEntry } from '../../model/timeentry';
import { Task } from '../../model/task';
import * as moment from 'moment';
import storage from 'electron-json-storage';
import { AppConfig } from '../../../environments/environment';
const os = require('os');
const ical = require('node-ical');

@Component({
  selector: 'app-sync-login',
  templateUrl: './syncLogin.component.html',
  styleUrls: ['./syncLogin.component.scss'],
  providers: [ MyDataService ]
})

export class SyncLoginComponent implements OnInit {
  username: string;
  password: string;
  unauthorized: boolean;
  showCancel: boolean;
  loading: boolean;
  checkCancel: any;

  constructor(private router: Router, private myDataService: MyDataService, private routeActiveService: RouteActiveService) {
  }

  ngOnInit() {
    this.unauthorized = false;
    this.loading = false;
    this.showCancel = false;
    this.clearLocalStorage();

    let count = 0;
    this.checkCancel = setInterval( r => {
      count += 1;
      if (count >= 5) {
        this.showCancel = true;
        this.stopInterval();
      }
    }, 1000);
  }

  stopInterval() {
    clearInterval(this.checkCancel);
  }

  toMainApp() {
    this.stopInterval();
    this.routeActiveService.changeRoute('');
    this.router.navigate(['mainapp']);
  }

  cancelSync() {
    storage.clear( (error) => {
      if (error) throw error;
    });

    this.toMainApp();
  }

  clearLocalStorage() {
    storage.clear( (error) => {
      if (error) throw error;
    });

    this.getProjectFromPastel();

  }

  getProjectFromPastel() {
    const token = this.routeActiveService.userToken.value;
    this.myDataService.getProjectAndCategory(token).subscribe(resp => {
      this.routeActiveService.setUserProject(resp);
      this.syncTaskFromPastel(token);
    }, e => {
      this.loading = false;
      console.log(e);
    });

  }

  async syncTaskFromPastel(token) {
    const taskArray: Task[] = [];
    const timeEntryArray: TimeEntry[] = [];
    const machineName = os.hostname();

    this.username = this.routeActiveService.userProfile.value.email;
    const webEvents = await this.myDataService.syncCalendar(this.username);
    let holidayArray = [];
    let leaveArray = [];
    for (let k in webEvents) {
      if (webEvents.hasOwnProperty(k)) {
        var ev = webEvents[k];
        if (webEvents[k].type == 'VEVENT') {
          for (var d = ev.start; d <= ev.end; d.setDate(d.getDate() + 1)) {
            if (webEvents[k].summary.indexOf( "Half Day" ) >= 0) {
              leaveArray.push({date:moment(d).format('YYYY-MM-DD') , isHalfDay: true , summary: webEvents[k].summary});
            }else if (webEvents[k].summary.indexOf( "Leave" ) >= 0) {
              leaveArray.push({date:moment(d).format('YYYY-MM-DD'), isHalfDay: false , summary: webEvents[k].summary});
            }else {
              holidayArray.push(moment(d).format('YYYY-MM-DD'));
            }              
          }
        }
      }
    }
    storage.setSync(AppConfig.environment + '_holiday', holidayArray);
    storage.setSync(AppConfig.environment + '_leave', leaveArray);

    await this.myDataService.syncStandupToPastel(token).subscribe(resp => {
      this.saveSyncToStorage(resp, false);

      const month_check = moment().utc().add(-1, 'months');
      this.myDataService.syncTaskToPastel(token, taskArray, timeEntryArray, machineName, moment(new Date()).utc(), month_check)
      .subscribe(resp => {
        this.saveSyncToStorage(resp, true);
      });
    });
  }

  saveSyncToStorage(resp,isTaskResp) {
    if (isTaskResp) {
      resp.forEach( (index) => {
        const day = moment(index.count_date).format('YYYYMMDD');
        storage.setSync(AppConfig.environment + index.id, { id: index.id, name: index.name, user_id: index.user_id,
          category_id: index.category_id, count_date: day, duration_in_minutes: index.duration_in_minutes, is_OT: index.is_OT});
        index.time_entries.forEach( (time_entry) => {
          storage.setSync(AppConfig.environment + time_entry.id , { id: time_entry.id, started_at: time_entry.started_at, stopped_at: time_entry.stopped_at,
            task_id: time_entry.task_id, machine_name: time_entry.machine_name});
        });
      });
      
      this.toMainApp();
    }else {
      resp.forEach( (index) => {
        storage.setSync(AppConfig.environment + "_standup_project_" + index.id, { id: index.id, name: index.name,start_date: index.standup_config.start_date
          ,end_date: index.standup_config.end_date, start_time: index.standup_config.start_time, repeat_monday: index.standup_config.repeat_monday
          , repeat_tuesday: index.standup_config.repeat_tuesday, repeat_wednesday: index.standup_config.repeat_wednesday
          , repeat_thursday: index.standup_config.repeat_thursday, repeat_friday: index.standup_config.repeat_friday
          , repeat_saturday: index.standup_config.repeat_saturday, repeat_sunday: index.standup_config.repeat_sunday
          });
          index.sandclock_standup.forEach( (sandclock_standup) => {
            storage.setSync(AppConfig.environment + "_standup_report_" + sandclock_standup.id , { id:sandclock_standup.id, note: sandclock_standup.note, yesterday_task: sandclock_standup.yesterday_task
              ,today_task: sandclock_standup.today_task,project_id: sandclock_standup.project_id, standup_date: sandclock_standup.standup_date
            });
          });
      });
    }
  }
}
