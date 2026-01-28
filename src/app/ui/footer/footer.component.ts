import { Component } from '@angular/core';
import { RouteActiveService } from '../../route-active.service';
import * as $ from 'jquery';
import * as moment from 'moment';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent {
  
  constructor(private routeActiveService: RouteActiveService) { }
    
  setToday() {
    this.routeActiveService.setCurrentDate(moment(new Date()));
  }

  share() {
    this.routeActiveService.changeRoute('Share');
  }

  sandclockAssistant() {
    this.routeActiveService.changeRoute('Assistant');
  }
}
