import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../../route-active.service';

@Component({
  selector: 'app-leave-status',
  templateUrl: './leave-status.component.html',
  styleUrls: ['./leave-status.component.scss']
})
export class LeaveStatusComponent implements OnInit {

   leaveDate: Date | null = null;

  constructor(private routeActiveService: RouteActiveService) { }

  ngOnInit() {
    this.routeActiveService.selectedLeaveDate.subscribe(date => {
      this.leaveDate = date;
    });
  }

  onChangeDate() {
    this.routeActiveService.changeRoute('leave-plan');
  }

  onBack() {
    this.routeActiveService.changeRoute('Assistant');
  }

}
