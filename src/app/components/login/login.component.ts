import { User } from '../../model/user';
import { RouteActiveService } from '../../route-active.service';
import { MyDataService } from '../../providers/my_data.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TimeEntry } from '../../model/timeentry';
import { Task } from '../../model/task';
import * as moment from 'moment';
import storage from 'electron-json-storage';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
const os = require('os');
const machineName = os.hostname()
const crypto = require('crypto');

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  providers: [ MyDataService ]
})
export class LoginComponent implements OnInit {
  model: NgbDateStruct;
  username: string;
  password: string;
  unauthorized: boolean;
  loading: boolean;
  showAlertLogin: boolean;
  timeEntryArray: TimeEntry[];
  userToken;

  constructor(private router: Router, private myDataService: MyDataService, private routeActiveService: RouteActiveService) {
  }

  ngOnInit() {
    this.routeActiveService.setUserProject('');
    this.routeActiveService.setUserToken('');
    this.routeActiveService.setUserProfile('');
    this.unauthorized = false;
    this.showAlertLogin = false;
    this.loading = false;
    this.username = '';
    this.password = '';
    this.timeEntryArray = [];

    storage.get('email', (error, data) => {
      if (error) throw error;
      const email = this.decrypt(data.email);
      const password = this.decrypt(data.password);
      this.username = email ? email : '' ;
      this.password = password ? password : '';
    });
  }

  toSync() {
    this.routeActiveService.changeRoute('Login');
    this.router.navigate(['synclogin']);
  }
  
  loginPastel() {
    this.unauthorized = false;
    this.loading = true;
    this.myDataService.getPastelToken(this.username, this.password, machineName, false).subscribe(token => {
      if(token['warning']){
        this.showAlertLogin = true;
      } else {
        this.routeActiveService.setUserToken(token);
        this.getProfile(token);
      }
    }, e => {
      // Incorrect username or password
      if (e.statusText === 'Unauthorized') {
        this.unauthorized = true;
        this.loading = false;
        console.log('Incorrect username or password');
      }
    });
  }

  confrimLogin(){
    this.myDataService.getPastelToken(this.username, this.password, machineName, true).subscribe(token => {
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
    this.myDataService.getTitleName(this.username, this.password).subscribe(resp => {
      this.routeActiveService.setUserProfile(resp);
      this.toSync();
      const encryptedEmail = this.encrypt(this.username);
      const encryptedPassword = this.encrypt(this.password);
      storage.set('email',{email:encryptedEmail, password: encryptedPassword})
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
