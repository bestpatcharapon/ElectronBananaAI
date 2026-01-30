import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../../route-active.service';
import { LeaveplanAssistantService } from '../../../providers/leaveplan-assistant.service';

@Component({
  selector: 'app-leave-status',
  templateUrl: './leave-status.component.html',
  styleUrls: ['./leave-status.component.scss']
})
export class LeaveStatusComponent implements OnInit {

  leaveDate: Date | null = null;
  statusText = '';
  loading = false;

  constructor(
    private routeActiveService: RouteActiveService,
    private leaveplanAssistantService: LeaveplanAssistantService
  ) { }

  ngOnInit() {
    // รับวันที่ที่เลือก
    this.routeActiveService.selectedLeaveDate.subscribe(date => {
      this.leaveDate = date;
    });

    // รับข้อมูลจาก leave-plan และเริ่ม streaming
    this.routeActiveService.leaveResult.subscribe(data => {
      if (data && data.date) {
        this.loadLeaveStatus(data.date);
      }
    });
  }

  loadLeaveStatus(date: string) {
    this.loading = true;
    this.statusText = '';

    this.leaveplanAssistantService.checkLeaveStream(date)
      .subscribe({
        next: (textChunk) => {
          this.statusText += textChunk;
          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.statusText = 'Failed to check leave status';
          this.loading = false;
        },
        complete: () => {
          this.loading = false;
          if (!this.statusText) {
            this.statusText = 'No leave information available.';
          }
        }
      });
  }

  onChangeDate() {
    this.routeActiveService.changeRoute('leave-plan');
  }

  onBack() {
    this.routeActiveService.changeRoute('Assistant');
  }

}
