import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../../route-active.service';

@Component({
  selector: 'app-today-task',
  templateUrl: './today-task.component.html',
  styleUrls: ['./today-task.component.scss']
})
export class TodayTaskComponent implements OnInit {

  constructor(private routeActiveService: RouteActiveService) { }

  ngOnInit() {
  }

  onBack() {
    this.routeActiveService.changeRoute('Assistant');
  }

}
