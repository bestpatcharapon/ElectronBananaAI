import { User } from '../../model/user';
import { RouteActiveService } from '../../route-active.service';
import { MyDataService } from '../../providers/my_data.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TimeEntry } from '../../model/timeentry';
import { Task } from '../../model/task';
import * as moment from 'moment';
import storage from 'electron-json-storage';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  providers: [ MyDataService ]
})
export class LoginComponent implements OnInit {
  username: string;
  password: string;
  unauthorized: boolean;
  loading: boolean;
  timeEntryArray: TimeEntry[];

  constructor(private router: Router, private myDataService: MyDataService, private routeActiveService: RouteActiveService) {
  }

  ngOnInit() {
    this.routeActiveService.setUserProject('');
    this.routeActiveService.setUserToken('');
    this.routeActiveService.setUserProfile('');
    this.unauthorized = false;
    this.loading = false;
    this.username = 'thanabodee.thkt@gmail.com';
    this.password = '12345678';
    this.timeEntryArray = [];
  }

  toSync() {
    this.routeActiveService.changeRoute('Login');
    this.router.navigate(['synclogin']);
  }

  loginPastel() {
    this.unauthorized = false;
    this.loading = true;
    this.myDataService.getPastelToken(this.username, this.password).subscribe(token => {
      this.routeActiveService.setUserToken(token);
      this.getProfile(token);
    }, e => {
      // Incorrect username or password
      if (e.statusText === 'Unauthorized') {
        this.unauthorized = true;
        this.loading = false;
        console.log('Incorrect username or password');
      }
    });
  }

  getProfile(token) {
    this.myDataService.getTitleName(this.username, this.password).subscribe(resp => {
      this.routeActiveService.setUserProfile(resp);
      this.toSync();
    }, e => {
      this.loading = false;
      console.log(e);
    });
  }
}
