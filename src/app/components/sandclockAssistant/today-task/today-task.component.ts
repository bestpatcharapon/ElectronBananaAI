import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../../route-active.service';
import { TodayAssistantService } from '../../../providers/today-assistant.service';
import { MarkdownService } from '../../../providers/markdown.service';

@Component({
  selector: 'app-today-task',
  templateUrl: './today-task.component.html',
  styleUrls: ['./today-task.component.scss']
})
export class TodayTaskComponent implements OnInit {

  todayDate: string = '';
  taskText = '';
  placeholderText = 'Banana AI is processing your task...';

  constructor(
    private routeActiveService: RouteActiveService,
    private todayAssistantService: TodayAssistantService,
    private markdownService: MarkdownService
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
    this.taskText = '';
    this.placeholderText = 'Banana AI is processing your task...';

    this.todayAssistantService
      .getTodayTasksStream()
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
        },
        complete: () => {
          this.placeholderText = '';
          if (!this.taskText) {
            this.taskText = 'No tasks found.';
          }
        }
      });
  }

  onBack() {
    this.routeActiveService.changeRoute('Assistant');
  }

  parseMarkdown(text: string): string {
    return this.markdownService.parseMarkdown(text);
  }

}
