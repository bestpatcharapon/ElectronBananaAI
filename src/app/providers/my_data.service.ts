import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfig } from 'root/../environments/environment';

@Injectable()
export class MyDataService {
  resources: string;

  constructor (protected http: HttpClient) {}

  getData() {
    return this.http.get(`${AppConfig.baseUrl}/api`);
  }

  getTestData(username, password) {
    return this.http.post(`${AppConfig.baseUrl}/api/users/sign_in`, {
      user_login: {
        email: username,
        password: password
      }
    });
  }

  sendTokenToPastel(token) {
    return this.http.get(`${AppConfig.baseUrl}/api/v1/projects/6`, {
      headers: {
        'X-User-Email': token.email,
        'X-User-Token': token.auth_token
      }
    });
  }

  sendData(workarray) {
    return this.http.post(`${AppConfig.baseUrl}/api/receive`, { workarray });
  }
}
