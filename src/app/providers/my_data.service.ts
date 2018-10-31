import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfig } from 'root/../environments/environment';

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
