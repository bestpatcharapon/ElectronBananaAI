import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
const { ipcRenderer } = require("electron");

@Injectable()
export class RouteActiveService {
  routeActived = new BehaviorSubject<string>('Login');
  userProject = new BehaviorSubject<any>('');
  userToken = new BehaviorSubject<any>('');
  userProfile = new BehaviorSubject<any>('');
  currentDate = new BehaviorSubject<any>('');
  idleTimeStatus = new BehaviorSubject<boolean>(true);
  idleTimeLimited = new BehaviorSubject<any>(15); // time in minutes
  idleTimeChoice = new BehaviorSubject<any>('');
  currentTrackingStatus = new BehaviorSubject<boolean>(false);
  selectedLeaveDate = new BehaviorSubject<Date | null>(null);
  leaveResult = new BehaviorSubject<any>(null);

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
    this.idleTimeStatus.next(status);
    this.idleTimeLimited.next(value);
    ipcRenderer.send("setStatus", status);
    ipcRenderer.send("setDetectTime", value);
  }

  choiceIdleTime(choice) {
    this.idleTimeChoice.next(choice);
  }

  changeTrackingStatus(status) {
    this.currentTrackingStatus.next(status);
  }
}
