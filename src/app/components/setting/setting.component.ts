import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RouteActiveService } from '../../route-active.service';
import * as moment from 'moment';
import { MyDataService } from '../../providers/my_data.service';
import { AppConfig } from '../../../environments/environment';
import storage from 'electron-json-storage';

@Component({
  selector: 'app-setting',
  templateUrl: './setting.component.html',
  styleUrls: ['./setting.component.scss']
})
export class SettingComponent implements OnInit {
  firstName: string;
  lastName: string;
  email: string;
  idle_status: boolean;
  idle_limited: number;
  showAlertNoti: boolean;
  alertText;

  constructor(private router: Router, private myDataService: MyDataService, private routeActiveService: RouteActiveService) {
    this.routeActiveService.userProfile.subscribe(resp => {
      this.firstName = this.routeActiveService.userProfile.value.first_name;
      this.lastName = this.routeActiveService.userProfile.value.last_name;
      this.email = this.routeActiveService.userProfile.value.email;
    });
  }

  ngOnInit() {
    this.idle_status = this.routeActiveService.idleTimeStatus.value;
    this.idle_limited = this.routeActiveService.idleTimeLimited.value;
    this.alertText = "";
    this.showAlertNoti = false;
  }

  saveSetting() {
    console.log(this.idle_status + " <> " + this.idle_limited);
    this.routeActiveService.settingIdleTime(this.idle_status, this.idle_limited);
    this.routeActiveService.changeRoute('Main');
  }

  async refreshMetadata (){
    console.log(storage.getSync(AppConfig.environment + '_holiday'));
    const webEvents = await this.myDataService.syncCalendar(this.routeActiveService.userProfile.value.email);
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

    const token = this.routeActiveService.userToken.value;
    await this.myDataService.syncStandupToPastel(token).subscribe(resp => {
      this.saveSyncToStorage(resp);
    });

  }

   saveSyncToStorage(resp) {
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
    
    console.log(storage.getSync(AppConfig.environment + '_holiday'));
    this.alertText ="Refresh successful!";
    this.showAlertNoti = true;
    }

}
