import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RouteActiveService } from '../../route-active.service';
import * as moment from 'moment';

@Component({
  selector: 'app-setting',
  templateUrl: './setting.component.html',
  styleUrls: ['./setting.component.scss']
})
export class SettingComponent implements OnInit {
  firstName: string;
  lastName: string;
  email: string;
  check_detect: boolean;
  detect_value: number;

  constructor(private router: Router, private routeActiveService: RouteActiveService) {
    this.routeActiveService.userProfile.subscribe(resp => {
      this.firstName = this.routeActiveService.userProfile.value.first_name;
      this.lastName = this.routeActiveService.userProfile.value.last_name;
      this.email = this.routeActiveService.userProfile.value.email;
    });
  }

  ngOnInit() {
    this.check_detect = this.routeActiveService.detectIdleStatus.value;
    this.detect_value = this.routeActiveService.idleTimeSetting.value;
  }

  saveSetting() {
    this.routeActiveService.settingIdleTime(this.check_detect, this.detect_value);
    this.routeActiveService.changeRoute('Main');
  }
}
