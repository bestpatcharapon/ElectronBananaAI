import { User } from '../../model/user';
import { RouteActiveService } from '../../route-active.service';
import { MyDataService } from '../../providers/my_data.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TimeEntry } from '../../model/timeentry';
import { Task } from '../../model/task';
import * as moment from 'moment';
import storage from 'electron-json-storage';
const os = require('os');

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

  syncTaskFromPastel(token) {
    const taskArray: Task[] = [];
    const timeEntryArray: TimeEntry[] = [];
    const machineName = os.hostname();

    this.myDataService.syncTaskToPastel(token, taskArray, timeEntryArray, machineName)
      .subscribe(resp => {
        this.saveSyncToStorage(resp);
      });
  }

  saveSyncToStorage(resp) {
    resp.forEach( (index) => {
      const day = moment(index.count_date).format('YYYYMMDD');
      storage.setSync(index.id, { id: index.id, name: index.name, user_id: index.user_id,
        category_id: index.category_id, count_date: day, duration_in_minutes: index.duration_in_minutes});
      index.time_entries.forEach( (time_entry) => {
        storage.setSync(time_entry.id , { id: time_entry.id, started_at: time_entry.started_at, stopped_at: time_entry.stopped_at,
          task_id: time_entry.task_id, machine_name: time_entry.machine_name});
      });
    });
    this.toMainApp();
  }
}
