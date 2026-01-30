import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../../route-active.service';
import { LassweekAssistantService } from '../../../providers/lassweek-assistant.service';
@Component({
  selector: 'app-last-week-task',
  templateUrl: './last-week-task.component.html',
  styleUrls: ['./last-week-task.component.scss']
})
export class LastWeekTaskComponent implements OnInit {

  weekRange: string = '';
  taskText = '';
  loading = false;

  constructor(
    private routeActiveService: RouteActiveService,
    private pastelAssistantService: LassweekAssistantService
  ) { }

  private setLastWeekRange() {
    const today = new Date();

    // วันจันทร์ของสัปดาห์นี้
    const currentMonday = new Date(today);
    const day = currentMonday.getDay(); // 0 = Sun, 1 = Mon
    const diffToMonday = day === 0 ? -6 : 1 - day;
    currentMonday.setDate(today.getDate() + diffToMonday);

    // สัปดาห์ก่อน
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

    this.pastelAssistantService.getLastWeekTasksStream()
      .subscribe({
        next: (textChunk) => {
          this.taskText += textChunk;
          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.taskText = 'Failed to load last week tasks';
          this.loading = false;
        },
        complete: () => {
          this.loading = false;
          if (!this.taskText) {
            this.taskText = 'No tasks found.';
          }
        }
      });
  }

  onBack() {
    this.routeActiveService.changeRoute('Assistant');
  }

}
