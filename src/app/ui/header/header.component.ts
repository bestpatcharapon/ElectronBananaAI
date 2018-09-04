import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../route-active.service';
import * as $ from 'jquery';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  providers: [ RouteActiveService ]
})
export class HeaderComponent implements OnInit {
  isStartTracking: boolean;

  constructor(private routeActiveService: RouteActiveService) { }

  public ngOnInit() {
    $(document).ready(function() {
      $("#menu").click(function() {
        document.getElementById("side_nav").style.width = "300px";
      });

      $("#closebtn").click(function() {
        document.getElementById("side_nav").style.width = "0";
      });
    });

    this.isStartTracking = true;

    this.routeActiveService.routeActived.subscribe(resp => {
      if (resp === 'isStartTrackingPage') {
        this.isStartTracking = false;
      } else {
        this.isStartTracking = true;
      }
    });
  }

  setIsStartTracking() {
    this.routeActiveService.changeRoute('isStartTrackingPage');
  }


}
