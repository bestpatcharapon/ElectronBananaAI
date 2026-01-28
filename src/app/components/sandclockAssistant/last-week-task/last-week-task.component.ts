import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../../route-active.service';

@Component({
  selector: 'app-last-week-task',
  templateUrl: './last-week-task.component.html',
  styleUrls: ['./last-week-task.component.scss']
})
export class LastWeekTaskComponent implements OnInit {

  constructor( private routeActiveService: RouteActiveService,) { }

  ngOnInit() {
  }

  onBack() {
    this.routeActiveService.changeRoute('Assistant');
  }

}
