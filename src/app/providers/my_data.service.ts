import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfig } from 'root/../environments/environment';
const ical = require('node-ical');

@Injectable()
export class MyDataService {
  resources: string;

  constructor (protected http: HttpClient) {}

  getPastelToken(username, password, machineName, isConfrim=false) {
    return this.http.post(`${AppConfig.baseUrl}/api/users/sign_in`, {
      user_login: {
        email: username,
        password: password,
        machine_name: machineName,
        confrim : true ? isConfrim : false
      }
    });
  }

  addTaskToPastel(task, token) {
    return this.http.post(`${AppConfig.baseUrl}/api/v1/add_update_task`, task,  {
      headers: {
        'X-User-Email': token.email,
        'X-User-Token': token.auth_token
      }
    });
  }

  addTimeEntryPastel(timeEntry, token) {
    return this.http.post(`${AppConfig.baseUrl}/api/v1/add_time_entry`, timeEntry,  {
      headers: {
        'X-User-Email': token.email,
        'X-User-Token': token.auth_token
      }
    });
  }

  deleteTaskFromPastel(taskId, token) {
    return this.http.delete(`${AppConfig.baseUrl}/api/v1/delete_task/${taskId}`,{
      headers: {
        'X-User-Email': token.email,
        'X-User-Token': token.auth_token
      }
    });
  }

  getTitleName(username, password) {
    return this.http.post(`${AppConfig.baseUrl}/api/users/profile`, {
      user_login: {
        email: username,
        password: password
      }
    });
  }

  getProjectAndCategory(token) {
    return this.http.get(`${AppConfig.baseUrl}/api/v1/projects`, {
      headers: {
        'X-User-Email': token.email,
        'X-User-Token': token.auth_token
      }
    });
  }

  syncStandupToPastel(token) {
    return this.http.get(`${AppConfig.baseUrl}/api/v1/sync_standup`, {
      headers: {
        'X-User-Email': token.email,
        'X-User-Token': token.auth_token
      }
    });
  }

  addStandupToPastel(standup, token) {
    return this.http.post(`${AppConfig.baseUrl}/api/v1/add_update_standup`, standup,  {
      headers: {
        'X-User-Email': token.email,
        'X-User-Token': token.auth_token
      }
    });
  }
  
  syncTaskToPastel(token, task, timeEntry, machineName) {
    return this.http.post(`${AppConfig.baseUrl}/api/v1/sync`, { task, timeEntry, machineName }, {
      headers: {
        'X-User-Email': token.email,
        'X-User-Token': token.auth_token
      }
    });
  }
  
  syncCalendar(userName) {
    return ical.async.fromURL(`${AppConfig.somsriUrl}/dayoff.ics?email="${userName}"`);
  }

}
