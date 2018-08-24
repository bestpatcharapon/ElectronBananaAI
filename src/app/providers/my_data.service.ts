import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AppConfig } from 'root/../environments/environment';

@Injectable()
export class MyDataService {
  resources: string;

  constructor (protected http: HttpClient) {}

  getData() {
    return this.http.get(`${AppConfig.baseUrl}/todos`);
  }
}
