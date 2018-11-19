import { Component, OnInit, Input, Output, EventEmitter  } from '@angular/core';
import { RouteActiveService } from '../../route-active.service';
import { Workarray } from '../../model/workarray';
import storage from 'electron-json-storage';
import * as moment from 'moment';

@Component({
  selector: 'app-share',
  templateUrl: './share.component.html',
  styleUrls: ['./share.component.scss']
})
export class ShareComponent implements OnInit {
  @Input('date') currDate: any;
  date;
  displayDate;
  taskArray;
  projectArray;

  constructor(private routeActiveService: RouteActiveService) {
    this.routeActiveService.userProject.subscribe(resp => {
      this.projectArray = this.routeActiveService.userProject.value;
    });
  }

  ngOnInit() {
    this.date = this.currDate;
    this.displayDate = this.date.format('DD MMMM YYYY');
    this.taskArray = [];
    this.getTaskToDisplay();
  }

  toMainScreen() {
    this.routeActiveService.changeRoute('');
  }

  getTaskToDisplay() {
    storage.getAll((error, data) => {
      const keys = Object.keys(data);
      keys.forEach(key => {
        if (data[key].category_id && moment(this.date).isSame(data[key].count_date, 'day')) {
          this.pushToTaskArray(data[key]);
        }
      });
    });
  }

  pushToTaskArray(data) {
    const createTaskArray = new Workarray();
    createTaskArray.id = data.id;
    createTaskArray.project = this.getProjectFromCategory(data.category_id);
    createTaskArray.task = data.name;
    createTaskArray.displayTime = this.calculateMinuteToDisplay(data.duration_in_minutes);
    this.taskArray.push(createTaskArray);
  }

  getProjectFromCategory(categoryId) {
    for (const project of this.projectArray) {
      for (const category of project.catagories) {
        if (+categoryId === +category.id) {
          return project.name;
        }
      }
    }
  }

  calculateMinuteToDisplay(time) {
    if (!time) { time = 0; }
    return ((time * 60) / 3600).toFixed(2);
  }

  copyMessage(taskArray) {
    const selBox = document.createElement('textarea');
    selBox.style.position = 'fixed';
    selBox.style.left = '0';
    selBox.style.top = '0';
    selBox.style.opacity = '0';
    selBox.value = this.fillTextArea(taskArray);
    document.body.appendChild(selBox);
    selBox.focus();
    selBox.select();
    document.execCommand('copy');
    document.body.removeChild(selBox);
  }

  fillTextArea(taskArray) {
    let text = '';
    for (const task of taskArray) {
      text += '- [' + task.project + '] ' + task.task + ' : ' + task.displayTime + ' \n';
    }
    return text;
  }
}
