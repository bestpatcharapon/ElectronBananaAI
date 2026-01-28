import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../../route-active.service';
import { TodayAssistantService } from '../../../providers/today-assistant.service';

@Component({
  selector: 'app-today-task',
  templateUrl: './today-task.component.html',
  styleUrls: ['./today-task.component.scss']
})
export class TodayTaskComponent implements OnInit {

  taskText = 'Loading tasks...';

  constructor(
    private routeActiveService: RouteActiveService,
    private todayAssistantService: TodayAssistantService
  ) { }

  ngOnInit() {
    this.fetchTasks();
  }
  fetchTasks() {
    this.taskText = ''; // Clear predefined text
    this.todayAssistantService
      .getTodayTasksStream('วันนี้ฉันมีงานอะไรบ้าง')
      .subscribe({
        next: (textChunk) => {
          this.taskText += textChunk;
        },
        error: (err) => {
          console.error(err);
          this.taskText = 'Failed to load tasks';
        },
        complete: () => {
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
