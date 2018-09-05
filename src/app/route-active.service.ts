import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

@Injectable()
export class RouteActiveService {
  routeActived = new BehaviorSubject<string>('aaa');

  constructor() { }

  changeRoute(newRoute: string) {
    this.routeActived.next(newRoute);
  }
}
