import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable()
export class MyDataService {
  resources: string;

  private apiUrl = 'https://jsonplaceholder.typicode.com/todos';

  constructor (protected http: HttpClient) {}

  getData() {
    return this.http.get(this.apiUrl);
  }
}
