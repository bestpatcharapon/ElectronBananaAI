import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfig } from 'root/../environments/environment';
import { TimeEntry } from '../model/timeentry';

@Injectable()
export class MyDataService {
  resources: string;

  constructor (protected http: HttpClient) {}

  getPastelToken(username, password) {
    return this.http.post(`${AppConfig.baseUrl}/api/users/sign_in`, {
      user_login: {
        email: username,
        password: password
      }
    });
  }

  addTaskToPastel(task, token) {
    return this.http.post(`${AppConfig.baseUrl}/api/v1/add_update_task`,task,  {
      headers: {
        'X-User-Email': token.email,
        'X-User-Token': token.auth_token
      }
    });
  }

  addTimeEntryPastel(TimeEntry, token) {
    return this.http.post(`${AppConfig.baseUrl}/api/v1/add_time_entry`,TimeEntry,  {
      headers: {
        'X-User-Email': token.email,
        'X-User-Token': token.auth_token
      }
    });
  }

  deleteTaskFromPastel(taskId,token) {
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

  syncTaskToPastel(token, task, timeEntry) {
    return this.http.post(`${AppConfig.baseUrl}/api/v1/sync`, { task, timeEntry }, {
      headers: {
        'X-User-Email': token.email,
        'X-User-Token': token.auth_token
      }
    });
  }
}
