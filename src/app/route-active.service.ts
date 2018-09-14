import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

@Injectable()
export class RouteActiveService {
  routeActived = new BehaviorSubject<string>('Login');
  userActived = new BehaviorSubject<string>('');
  userProject = new BehaviorSubject<any>('');

  constructor() { }

  changeRoute(newRoute: string) {
    this.routeActived.next(newRoute);
  }

  userLogin(username: string) {
    this.userActived.next(username);
  }

  setUserProject(project) {
    this.userProject.next(project);
  }

}
