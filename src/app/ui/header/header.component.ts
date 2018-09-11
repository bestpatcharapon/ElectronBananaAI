import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../route-active.service';
import * as $ from 'jquery';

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

  closeMainApp() {
    this.routeActiveService.changeRoute('Login');
    this.routeActiveService.setUserProject('');
  }
}
