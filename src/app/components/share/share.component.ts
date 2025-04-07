import { Component, OnInit, Input, Output, EventEmitter  } from '@angular/core';
import { RouteActiveService } from '../../route-active.service';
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
  loading: boolean;

  constructor(private routeActiveService: RouteActiveService) {
    this.routeActiveService.userProject.subscribe(resp => {
      this.projectArray = this.routeActiveService.userProject.value;
    });
  }

  ngOnInit() {
    this.date = this.currDate;
    this.displayDate = this.date.format('DD MMMM YYYY');
    this.taskArray = ' Task on [ ' + this.displayDate + ']  \n';
    this.getTaskToDisplay();
    this.loading = true;
  }

  toMainScreen() {
    this.routeActiveService.changeRoute('');
  }

  getTaskToDisplay() {
    storage.getAll((error, data) => {
      const keys = Object.keys(data);
      keys.forEach(key => {
        if (data[key].category_id && moment(this.date).isSame(data[key].count_date, 'day')) {
          this.fillTextArea(data[key]);
        }
      });
    });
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
    selBox.value = this.taskArray;
    document.body.appendChild(selBox);
    selBox.focus();
    selBox.select();
    document.execCommand('copy');
    document.body.removeChild(selBox);
  }

  fillTextArea(data) {
    const project = this.getProjectFromCategory(data.category_id);
    const task = data.name;
    const time = this.calculateMinuteToDisplay(data.duration_in_minutes);
    this.taskArray += '- [' + project + '] ' + task + ' : ' + time + ' \n';
    this.taskArray += '---------------------------------------------- \n';
    this.loading = false;
  }
}
