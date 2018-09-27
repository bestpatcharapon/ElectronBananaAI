import { Component, OnInit } from '@angular/core';
import Store from '../../../../store.js';
import { RouteActiveService } from '../../route-active.service';
import * as $ from 'jquery';

const store = new Store({
  configName: 'projectTimer'
});

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {

  constructor(private routeActiveService: RouteActiveService) { }

  public ngOnInit() {
    $(document).ready(function() {
      $('#menu').click(function() {
        document.getElementById('side_nav').style.width = '300px';
      });

      $('#closebtn').click(function() {
        document.getElementById('side_nav').style.width = '0';
      });
    });
  }

  setIsStartTracking() {
    this.routeActiveService.changeRoute('isStartTrackingPage');
  }

  Logout() {
    this.routeActiveService.changeRoute('Login');
    this.routeActiveService.setUserProject('');
    this.routeActiveService.setUserProject('');

    store.set('projectCount', 0);
    window.location.reload();
  }

  changeLog() {
    // this.routeActiveService.changeRoute('Changelog');
    this.routeActiveService.changeRoute('About');
  }
}
