import { User } from '../../model/user';
import { RouteActiveService } from '../../route-active.service';
import { MyDataService } from '../../providers/my_data.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TimeEntry } from '../../model/timeentry';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
const os = require('os');
const machineName = os.hostname();
const crypto = require('crypto');
const axios = require('axios');
const oauth = require('axios-oauth-client');
import { AppConfig } from '../../../environments/environment';

const TOKEN_ENDPOINT = 'https://login.microsoftonline.com/' + AppConfig.tenant_id + '/oauth2/v2.0/token';
const AUTH_ENDPOINT ='https://login.microsoftonline.com/' + AppConfig.tenant_id + '/oauth2/v2.0/authorize?client_id=' + AppConfig.app_id + '&response_type=code&scope=' + AppConfig.scope + '&redirect_uri=' + AppConfig.redirect_uri;


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  providers: [ MyDataService ]
})
export class LoginComponent implements OnInit {
  model: NgbDateStruct;
  mstoken: string;
  unauthorized: boolean;
  loading: boolean;
  showAlertLogin: boolean;
  timeEntryArray: TimeEntry[];
  email: string;
  hasLocalEmail: boolean;

  constructor(private router: Router, private myDataService: MyDataService, private routeActiveService: RouteActiveService) {
  }

  async ngOnInit() {
    this.routeActiveService.setUserProject('');
    this.routeActiveService.setUserToken('');
    this.routeActiveService.setUserProfile('');
    this.unauthorized = false;
    this.hasLocalEmail = false;
    this.showAlertLogin = false;
    this.loading = false;
    this.mstoken = '';
    this.email = '';
    this.timeEntryArray = [];

    window.localStorage.setItem(AppConfig.environment + '_machine_name', machineName);
    window.localStorage.setItem(AppConfig.environment + '_mstoken','');
    const refresh_token = window.localStorage.getItem(AppConfig.environment + '_refreshtoken');
    if(refresh_token != undefined && refresh_token != "") {
      // await this.autoLogin(refresh_token);
      this.hasLocalEmail = true;
      this.email = window.localStorage.getItem(AppConfig.environment + '_email');
    };
  }

  toSync() {
    this.routeActiveService.changeRoute('Login');
    this.router.navigate(['synclogin']);
  }
  
  async loginPastel() {
    this.unauthorized = false;
    const electron = require('electron');
    const BrowserWindow = electron.remote.BrowserWindow;

    let authenWin = new BrowserWindow({
      width: 800,
      height: 600
    });
    authenWin.webContents.session.clearStorageData();

    authenWin.webContents.on('did-redirect-navigation', async function(event, url) {
      if (url.indexOf("code=") >= 0) {
        // Hide window immediately to prevent "Phishing" warning or blank page
        authenWin.hide(); 
        
        let params = url.split("code=");
        let code_param = params[1].split("&session_state");
        const getClientCredentials  = oauth.client(axios.create(), {
          url: TOKEN_ENDPOINT,
          grant_type: 'authorization_code',
          client_id: AppConfig.app_id,
          redirect_uri: AppConfig.redirect_uri,
          code: code_param[0],
          scope: AppConfig.scope,
        });
        const auth = await getClientCredentials();
        
        // 1. Save Graph Token (Existing logic)
        window.localStorage.setItem(AppConfig.environment + '_mstoken', auth.access_token);
        window.localStorage.setItem(AppConfig.environment + '_refreshtoken', auth.refresh_token);

        // 2. Request Azure DevOps Token using Refresh Token (New logic)
        try {
          const getAdoToken = oauth.client(axios.create(), {
            url: TOKEN_ENDPOINT,
            grant_type: 'refresh_token',
            client_id: AppConfig.app_id,
            refresh_token: auth.refresh_token,
            scope: AppConfig.azureDevOpsScope, 
          });
          
          const adoAuth = await getAdoToken();
          window.localStorage.setItem(AppConfig.environment + '_azuredevops_token', adoAuth.access_token);
          console.log(' Azure DevOps Token acquired successfully');
        } catch (error) {
          console.error('Failed to get Azure DevOps token:', error);
        }
        
      }else {
        alert("Something went wrong and we couldn't" +
            'log you in using Office 365. Please try again.');

        this.logoutService.logout();
      }
      authenWin.close();
    });
    await authenWin.loadURL(AUTH_ENDPOINT);


    authenWin.on('close', (e) => {
      this.mstoken = window.localStorage.getItem(AppConfig.environment + '_mstoken');
      this.myDataService.getPastelToken365(this.mstoken, machineName, false).subscribe(token => {
        if(token['warning']){
          this.showAlertLogin = true;
        } else {
          window.localStorage.setItem(AppConfig.environment + '_pastel_token', token['auth_token']);
          this.routeActiveService.setUserToken(token);
          this.getProfile(token);
          //console.log('Pastel Token:', token);
        }
      }, e => {
        // Incorrect username or password
        if (e.statusText === 'Unauthorized') {
          this.unauthorized = true;
          this.loading = false;
          console.log('Incorrect username or password');
        }
      });
    });

  }

  async autoLogin365() {
    const refresh_token = window.localStorage.getItem(AppConfig.environment + '_refreshtoken');
    const getClientCredentials  = oauth.client(axios.create(), {
      url: TOKEN_ENDPOINT,
      grant_type: 'refresh_token',
      client_id: AppConfig.app_id,
      redirect_uri: AppConfig.redirect_uri,
      refresh_token: refresh_token
    });
    const auth = await getClientCredentials();
    window.localStorage.setItem(AppConfig.environment + '_mstoken', auth.access_token);
    
    // Refresh Azure DevOps token as well
    try {
      const getAdoToken = oauth.client(axios.create(), {
        url: TOKEN_ENDPOINT,
        grant_type: 'refresh_token',
        client_id: AppConfig.app_id,
        refresh_token: refresh_token,
        scope: AppConfig.azureDevOpsScope,
      });
      const adoAuth = await getAdoToken();
      window.localStorage.setItem(AppConfig.environment + '_azuredevops_token', adoAuth.access_token);
    } catch (error) {
      console.error('Failed to refresh Azure DevOps token:', error);
    }
    this.confirmLogin();
  }

  confirmLogin(){
    // this.loginPastel();
    this.mstoken = window.localStorage.getItem(AppConfig.environment + '_mstoken');
    this.myDataService.getPastelToken365(this.mstoken, machineName, true).subscribe(token => {
      window.localStorage.setItem(AppConfig.environment + '_pastel_token', token['auth_token']);
      this.routeActiveService.setUserToken(token);
      this.getProfile(token);
    })
    this.showAlertLogin = false;
    this.loading = false;
  }

  cancelLogin(){
    this.showAlertLogin = false;
    this.loading = false;
  }

  getProfile(token) {
    this.myDataService.getTitleName365(this.mstoken).subscribe(resp => {
      this.routeActiveService.setUserProfile(resp);
      window.localStorage.setItem(AppConfig.environment + '_email', this.routeActiveService.userProfile.value.email);
      this.toSync();
    }, e => {
      this.loading = false;
      console.log(e);
    });
  }
  
  algorithm = 'aes-256-cbc';
  key = new Buffer([76, 105, 199, 48, 81, 103, 137, 136, 160, 127, 56, 158, 163, 151, 57, 136, 212, 51, 38, 228, 127, 174, 159, 15, 228, 126, 237, 2, 104, 234, 181, 110]);
  // key for encrypt and decrypt should be the same

  encrypt(text) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + encrypted;
  }
  
  decrypt(text) {
      const iv = Buffer.from(text.slice(0, 32), 'hex');
      const encryptedText = text.slice(32);
      const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
      let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      return decrypted;
  }

}
