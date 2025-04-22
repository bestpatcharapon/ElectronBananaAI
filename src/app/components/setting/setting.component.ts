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


    this.alertText ="Refresh successful!";
    this.showAlertNoti = true;
  }
}
