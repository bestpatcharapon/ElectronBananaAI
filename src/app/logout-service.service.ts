import { Injectable } from '@angular/core';
import { RouteActiveService } from './route-active.service';

@Injectable({
  providedIn: 'root'
})
export class LogoutServiceService {

  constructor( private routeActiveService: RouteActiveService) { }
  logout() {
    this.routeActiveService.changeRoute('Login');
    this.routeActiveService.setUserProject('');
    this.routeActiveService.setUserToken('');
  }

}
