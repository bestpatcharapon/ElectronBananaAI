import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../../route-active.service';
import { TodayAssistantService } from '../../../providers/today-assistant.service';

@Component({
  selector: 'app-today-task',
  templateUrl: './today-task.component.html',
  styleUrls: ['./today-task.component.scss']
})
export class TodayTaskComponent implements OnInit {

  todayDate: string = '';
  taskText = 'Loading tasks...';

  constructor(
    private routeActiveService: RouteActiveService,
    private todayAssistantService: TodayAssistantService
  ) { }

  private setTodayDate() {
    const today = new Date();

    this.todayDate = today.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  ngOnInit() {
    this.setTodayDate();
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
