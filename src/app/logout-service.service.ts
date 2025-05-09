import { Injectable } from '@angular/core';
import { RouteActiveService } from './route-active.service';
import storage from 'electron-json-storage';

@Injectable({
  providedIn: 'root'
})
export class LogoutServiceService {

  constructor( private routeActiveService: RouteActiveService) { }
  logout() {
    this.routeActiveService.changeRoute('Login');
    this.routeActiveService.setUserProject('');
    this.routeActiveService.setUserToken('');

    // window.localStorage.clear();
    storage.clear( (error) => {
      if (error) throw error;
    });
    
    // window.close();
  }

}
