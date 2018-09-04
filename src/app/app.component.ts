import { Component } from '@angular/core';
import { ElectronService } from './providers/electron.service';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig } from '../environments/environment';
import { RouteActiveService } from './route-active.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  providers: [ RouteActiveService ]
})
export class AppComponent {

  constructor(public electronService: ElectronService,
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
        // console.log(resp);
        if (resp === 'isStartTrackingPage') {
          this.isStartTracking = false;
        } else {
          this.isStartTracking = true;
        }
      });
  }

}
