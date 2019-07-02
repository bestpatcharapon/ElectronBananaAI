import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
const { ipcRenderer } = require( "electron" );

@Injectable()
export class RouteActiveService {
  routeActived = new BehaviorSubject<string>('Login');
  userProject = new BehaviorSubject<any>('');
  userToken = new BehaviorSubject<any>('');
  userProfile = new BehaviorSubject<any>('');
  currentDate = new BehaviorSubject<any>('');
  detectIdleStatus = new BehaviorSubject<boolean>(true);
  idleTimeSetting = new BehaviorSubject<any>(15); // time in minute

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

  settingIdleTime(status, value) {
    this.detectIdleStatus.next(status);
    this.idleTimeSetting.next(value);
    ipcRenderer.send("setStatus", status);
    ipcRenderer.send("setDetectTime", value);
  }

}
