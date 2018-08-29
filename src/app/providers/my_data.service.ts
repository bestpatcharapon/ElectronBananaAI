import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfig } from 'root/../environments/environment';

@Injectable()
export class MyDataService {
  resources: string;

  constructor (protected http: HttpClient) {}

  getData() {
    // return this.http.get(`${AppConfig.baseUrl}/todos`);
    // this.http.post(`${AppConfig.baseUrl}/api/users/sign_in`, {
    //   user_login: {
    //     email: 'testteammember@bananacoding.com'
    //     password: '12345678'
    //   }
    // });
    // return this.http.get(`${AppConfig.baseUrl}/api/1`, {
    //   headers: {
    //     'X-User-Email': 'testteammember@bananacoding.com'
    //     'X-User-Token': 'yobdqTq9e-n9CxZsV177'
    //   }
    // });
    return this.http.get(`${AppConfig.baseUrl}/api`);

  }

  sendData(workarray) {
    return this.http.post(`${AppConfig.baseUrl}/api/receive`, { workarray });
  }
}
