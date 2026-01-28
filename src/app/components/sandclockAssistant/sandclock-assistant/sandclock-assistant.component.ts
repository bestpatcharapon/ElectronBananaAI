import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../../route-active.service';

@Component({
  selector: 'app-sandclock-assistant',
  templateUrl: './sandclock-assistant.component.html',
  styleUrls: ['./sandclock-assistant.component.scss']
})
export class SandclockAssistantComponent implements OnInit {

  constructor(private routeActiveService: RouteActiveService) { }

  ngOnInit() {
  }

  goToTodayTasks() {
    this.routeActiveService.changeRoute('today-task');
  }

  goToLastWeekTasks() {
    this.routeActiveService.changeRoute('last-week-tasks');
  }

  goToLeavePlan() {
    this.routeActiveService.changeRoute('leave-plan');
  }

}