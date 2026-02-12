import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { RouteActiveService } from '../../../route-active.service';
import { LastweekAssistantService } from '../../../providers/lastweek-assistant.service';
import { MarkdownService } from '../../../providers/markdown.service';
@Component({
  selector: 'app-last-week-task',
  templateUrl: './last-week-task.component.html',
  styleUrls: ['./last-week-task.component.scss']
})
export class LastWeekTaskComponent implements OnInit, OnDestroy {

  weekRange: string = '';
  taskText = '';
  placeholderText = 'Banana AI is processing your task...';
  loading = false;
  private taskSubscription?: Subscription;

  constructor(
    private routeActiveService: RouteActiveService,
    private pastelAssistantService: LastweekAssistantService,
    private markdownService: MarkdownService
  ) { }

  private setLastWeekRange() {
    const today = new Date();

    // This week's Monday
    const currentMonday = new Date(today);
    const day = currentMonday.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    currentMonday.setDate(today.getDate() + diffToMonday);

    // last week
    const lastWeekMonday = new Date(currentMonday);
    lastWeekMonday.setDate(currentMonday.getDate() - 7);

    const lastWeekSunday = new Date(lastWeekMonday);
    lastWeekSunday.setDate(lastWeekMonday.getDate() + 6);

    const startDay = lastWeekMonday.getDate();
    const endDay = lastWeekSunday.getDate();
    const month = lastWeekSunday.toLocaleDateString('en-GB', { month: 'long' });
    const year = lastWeekSunday.getFullYear();

    this.weekRange = `${startDay}–${endDay} ${month} ${year}`;
  }

  ngOnInit() {
    this.setLastWeekRange();
    this.loadLastWeekTasks();
  }

  loadLastWeekTasks() {
    this.loading = true;
    this.taskText = '';
    this.placeholderText = 'Banana AI is processing your task...';

    if (this.taskSubscription) {
      this.taskSubscription.unsubscribe();
    }

    this.taskSubscription = this.pastelAssistantService.getLastWeekTasksStream()
      .subscribe({
        next: (textChunk) => {
          if (textChunk === 'It may take time. Please wait...') {
            this.placeholderText = textChunk;
          } else if (textChunk === '') {
            this.placeholderText = 'Banana AI is processing your task...';
          } else {
            this.placeholderText = '';
            this.taskText += textChunk;
          }
        },
        error: (err) => {
          console.error(err);
          this.taskText = err;
          this.placeholderText = '';
          this.loading = false;
        },
        complete: () => {
          this.loading = false;
          this.placeholderText = '';
          if (!this.taskText) {
            this.taskText = 'No tasks found.';
          }
        }
      });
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
  }

  parseMarkdown(text: string): string {
    return this.markdownService.parseMarkdown(text);
  }

}
