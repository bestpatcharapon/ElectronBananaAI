import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

@Injectable()
export class RouteActiveService {
  routeActived = new BehaviorSubject<string>('Login');
  userProject = new BehaviorSubject<any>('');
  userToken = new BehaviorSubject<any>('');
  userProfile = new BehaviorSubject<any>('');
  currentDate = new BehaviorSubject<any>('');

  constructor() { }

  changeRoute(newRoute: string) {
    this.routeActived.next(newRoute);
  }

  setUserProject(project) {
    this.userProject.next(project);
  }

  setUserToken(token) {
    this.userToken.next(token);
  }

  setUserProfile(profile) {
    this.userProfile.next(profile);
  }

  setCurrentDate(date) {
    this.currentDate.next(date);
  }
}
