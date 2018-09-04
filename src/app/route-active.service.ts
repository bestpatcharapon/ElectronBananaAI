import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

@Injectable({
  providedIn: 'root'
})
export class RouteActiveService {
  private routeActived = new BehaviorSubject<string>('aaa');
  newRoute = this.routeActived.asObservable();

  constructor() { }

  changeRoute(newRoute: string) {
    this.routeActived.next(newRoute);
  }
}
