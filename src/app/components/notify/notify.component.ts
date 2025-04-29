import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RouteActiveService } from '../../route-active.service';
import { SandclockService } from '../../providers/sandcloock.service';
import { AppConfig } from '../../../environments/environment';

@Component({
  selector: 'app-notify',
  templateUrl: './notify.component.html',
  styleUrls: ['./notify.component.scss'],
  providers: [ SandclockService ]
})
export class NotifyComponent implements OnInit {

  notify_array: String[];
  notify_topic: String[];
  notify_text: String[];
  notify_type: String[];

  constructor(private router: Router, private sandclockService: SandclockService, private routeActiveService: RouteActiveService) {
  }

  ngOnInit() {
    this.notify_array = window.localStorage.getItem(AppConfig.environment + "notify").split(',');
    this.notify_array.shift();

    this.notify_type = [];
    this.notify_topic = [];
    this.notify_text = [];

    this.adjust_notify();
  }

  adjust_notify(){
    for (const text of this.notify_array) {
      if (text.includes("Please sent standup report for")) {
        this.notify_type.push("Standup");
        this.notify_topic.push("Please sent standup report for");
        this.notify_text.push(text.split("Please sent standup report for")[1]);
      }else {
        this.notify_type.push("Timetrack");
        this.notify_topic.push("Please enter your work hours on");
        this.notify_text.push(text.split("Please enter your work hours on")[1]);
      }
    }

    console.log(this.notify_topic)
    console.log(this.notify_text)
  }

  toMainScreen() {
    this.routeActiveService.changeRoute('');
  }

}
