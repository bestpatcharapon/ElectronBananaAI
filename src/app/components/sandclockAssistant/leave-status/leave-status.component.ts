import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { RouteActiveService } from '../../../route-active.service';
import { LeaveplanAssistantService } from '../../../providers/leaveplan-assistant.service';
import { MarkdownService } from '../../../providers/markdown.service';

@Component({
  selector: 'app-leave-status',
  templateUrl: './leave-status.component.html',
  styleUrls: ['./leave-status.component.scss']
})
export class LeaveStatusComponent implements OnInit, OnDestroy {

  leaveDate: Date | null = null;
  statusText = '';
  placeholderText = 'Banana AI is processing your leave plan...';
  loading = false;
  private taskSubscription?: Subscription;
  private leaveDateSubscription?: Subscription;
  private leaveResultSubscription?: Subscription;
 
  constructor(
    private routeActiveService: RouteActiveService,
    private leaveplanAssistantService: LeaveplanAssistantService,
    private markdownService: MarkdownService
  ) { }

  ngOnInit() {
    this.leaveDateSubscription = this.routeActiveService.selectedLeaveDate.subscribe(date => {
      this.leaveDate = date;
    });
 
    this.leaveResultSubscription = this.routeActiveService.leaveResult.subscribe(data => {
      if (data && data.date) {
        this.routeActiveService.leaveResult.next(null);
        this.loadLeaveStatus(data.date);
      }
    });
  }

  loadLeaveStatus(date: string) {
    this.loading = true;
    this.statusText = '';
    this.placeholderText = 'Banana AI is processing your leave plan...';

    if (this.taskSubscription) {
      this.taskSubscription.unsubscribe();
    }

    this.taskSubscription = this.leaveplanAssistantService.checkLeaveStream(date)
      .subscribe({
        next: (textChunk) => {
          if (textChunk === 'It may take time. Please wait...') {
            this.placeholderText = textChunk;
          } else if (textChunk === '') {
            this.placeholderText = 'Banana AI is processing your leave plan...';
          } else {
            this.placeholderText = '';
            this.statusText += textChunk;
          }
        },
        error: (err) => {
          console.error(err);
          this.statusText = err;
          this.placeholderText = '';
          this.loading = false;
        },
        complete: () => {
          this.loading = false;
          this.placeholderText = '';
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
    if (this.taskSubscription) {
      this.taskSubscription.unsubscribe();
      this.taskSubscription = undefined;
    }
    this.routeActiveService.changeRoute('Assistant');
  }

  ngOnDestroy() {
    if (this.taskSubscription) {
      this.taskSubscription.unsubscribe();
    }
    if (this.leaveDateSubscription) {
      this.leaveDateSubscription.unsubscribe();
    }
    if (this.leaveResultSubscription) {
      this.leaveResultSubscription.unsubscribe();
    }
  }

  parseMarkdown(text: string): string {
    return this.markdownService.parseMarkdown(text);
  }

}
