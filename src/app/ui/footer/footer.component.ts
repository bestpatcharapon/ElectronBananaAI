import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../route-active.service';
import * as $ from 'jquery';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
  providers: [ RouteActiveService ]
})
export class FooterComponent implements OnInit {
  isStartTracking: boolean;

  constructor(private routeActiveService: RouteActiveService) { }

  public ngOnInit() {
    this.isStartTracking = true;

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
