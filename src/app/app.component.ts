import { Component } from '@angular/core';
import { ElectronService } from './providers/electron.service';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig } from '../environments/environment';
import { RouteActiveService } from './route-active.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  isStartTracking: boolean;

  constructor(private router: Router, public electronService: ElectronService,
    private translate: TranslateService, private routeActiveService: RouteActiveService) {

    translate.setDefaultLang('en');
    console.log('AppConfig', AppConfig);

    if (electronService.isElectron()) {
      console.log('Mode electron');
      console.log('Electron ipcRenderer', electronService.ipcRenderer);
      console.log('NodeJS childProcess', electronService.childProcess);
    } else {
      console.log('Mode web');
    }

    this.routeActiveService.routeActived.subscribe(resp => {
        if (resp === 'isStartTrackingPage') {
          this.isStartTracking = false;
        } else if (resp === 'Login') {
          this.isStartTracking = false;
          this.router.navigate(['']);
        } else if (resp === 'Changelog') {
          this.isStartTracking = false;
          this.router.navigate(['changelog']);
        } else if (resp === 'About') {
          this.isStartTracking = false;
          this.router.navigate(['about']);
        } else if (resp === 'Share') {
          this.isStartTracking = false;
        } else {
          this.isStartTracking = true;
          this.router.navigate(['mainapp']);
        }
      });
  }

}
