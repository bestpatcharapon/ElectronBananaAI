import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../../route-active.service';
import { LassweekAssistantService } from '../../../providers/lassweek-assistant.service';
@Component({
  selector: 'app-last-week-task',
  templateUrl: './last-week-task.component.html',
  styleUrls: ['./last-week-task.component.scss']
})
export class LastWeekTaskComponent implements OnInit {

  taskText = '';
  loading = false;

  constructor( 
    private routeActiveService: RouteActiveService,
    private pastelAssistantService: LassweekAssistantService
  ) { }

  ngOnInit() {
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
