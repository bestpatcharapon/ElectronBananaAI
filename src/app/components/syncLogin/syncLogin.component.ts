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
  selector: 'app-sync-login',
  templateUrl: './synclogin.component.html',
  styleUrls: ['./synclogin.component.scss'],
  providers: [ MyDataService ]
})

export class SyncLoginComponent implements OnInit {
  username: string;
  password: string;
  unauthorized: boolean;
  showCancel: boolean;
  loading: boolean;
  timeEntryArray: TimeEntry[];
  checkCancel: any;

  constructor(private router: Router, private myDataService: MyDataService, private routeActiveService: RouteActiveService) {
  }

  ngOnInit() {
    this.unauthorized = false;
    this.loading = false;
    this.showCancel = false;
    this.timeEntryArray = [];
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
      this.fillterTaskToSync(token);
    }, e => {
      this.loading = false;
      console.log(e);
    });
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

  fillterTaskToSync(token) {
    const month_check = moment().add(-1, 'months').format('YYYYMMDD');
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
      this.filterTimeEntryToSync(task, token);
    });
  }

  filterTimeEntryToSync(task, token) {
    const timeEntry: TimeEntry[] = [];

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

    this.myDataService.syncTaskToPastel(token, task, timeEntry)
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
