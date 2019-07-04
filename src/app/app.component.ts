import { Component } from '@angular/core';
import { ElectronService } from './providers/electron.service';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig } from '../environments/environment';
import { RouteActiveService } from './route-active.service';
import { Router } from '@angular/router';
const { ipcRenderer, remote } = require( "electron" );

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  showHeaderMenu: boolean;
  showFooterMenu: boolean;
  showAlertIdleTime: boolean;
  getIdleTime: number;
  showIdleTime: string;
  idleTimeLimited: number;
  idleTimeStatus: boolean;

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
          this.showFooterMenu = false;
          this.showHeaderMenu = false;
        } else if (resp === 'Login') {
          this.showHeaderMenu = false;
          this.showFooterMenu = false;
          this.router.navigate(['']);
        } else if (resp === 'Changelog') {
          this.showFooterMenu = false;
          this.showHeaderMenu = false;
          this.router.navigate(['changelog']);
        } else if (resp === 'About') {
          this.showHeaderMenu = false;
          this.showFooterMenu = false;
          this.router.navigate(['about']);
        } else if (resp === 'Share') {
          this.showHeaderMenu = false;
          this.showFooterMenu = false;
        } else if (resp === 'Setting') {
          this.showHeaderMenu = true;
          this.showFooterMenu = false;
          this.router.navigate(['setting']);
        } else {
          this.showHeaderMenu = true;
          this.showFooterMenu = true;
          this.router.navigate(['mainapp']);
        }
      });
  }

  ngOnInit() {
    this.getIdleTime = remote.getGlobal('countIdleTime');
    this.idleTimeStatus = this.routeActiveService.idleTimeStatus.value;
    this.idleTimeLimited = this.routeActiveService.idleTimeLimited.value;

    ipcRenderer.send("setDetectTime", this.idleTimeLimited);
    ipcRenderer.send("setStatus", this.idleTimeStatus);
    let idleLoop: any;

    this.routeActiveService.idleTimeStatus.subscribe(status => {
      this.idleTimeLimited = this.routeActiveService.idleTimeLimited.value;
      clearInterval(idleLoop);
      if (status) {
        idleLoop = setInterval(() => {
          if (this.getIdleTime != remote.getGlobal('countIdleTime')) {
            
            this.getIdleTime = remote.getGlobal('countIdleTime');

            if (this.getIdleTime > (this.idleTimeLimited * 60) && this.routeActiveService.currentTrackingStatus.value && this.routeActiveService.routeActived.value != 'Login') {
              this.showAlertIdleTime = true;
              this.showIdleTime = (this.getIdleTime / 60).toFixed(2);
            } else {
              this.showAlertIdleTime = false;
            }
            // เหลือกรณี Idletime ของรอบก่อน และรอบปัจจุบันเท่ากันพอดี 
          }
        }, 1000)
      }
    });
  }

  optionalIdleTime(choice) {
    this.routeActiveService.choiceIdleTime(choice);
    this.showAlertIdleTime = false;
  }
}
