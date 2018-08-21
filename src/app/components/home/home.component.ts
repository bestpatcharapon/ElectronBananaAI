import { Component, OnInit } from '@angular/core';
const Store = require('../../../../store.js');

const store = new Store({
  configName: 'projectTimer',
  defaults: { projectCount: 0; }
});

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  private interval;
  private hours;
  private minutes;
  private seconds;
  private count;
  private running: boolean;
  private pause: boolean;
  private workarray: { name: string, time: string }[] = [];

  display;
  projectName: string;
  inputDisable: boolean;
  buttonName: string;

  constructor() {}

  ngOnInit() {
    this.inputDisable = false;
    this.running = false;
    this.pause = false;
    this.buttonName = 'Save';
    this.resetTime();
    this.displayTime();
    this.displayProject();
  }

  startTimer() {
    if (!this.running || this.pause) {
      this.running = true;
      this.pause = false;
      this.interval = setInterval( r => {
        this.seconds += 1;
        this.calculateTime();
        this.displayTime();
      }, 10);
    }
  }

  pauseTimer() {
    this.pause = true;
    clearInterval(this.interval);
  }

  stopTimer() {
    if (this.running) {
      // Save Name and Time
      this.count = store.get('projectCount');
      this.convertToMyFormat();
      this.displayTime();
      store.set(this.count, { name: '' + this.projectName, time: this.display });
      store.set('projectCount', this.count += 1);

      // Timer Field
      this.running = false;
      this.resetTime();
      this.displayTime();

      // Input Field
      this.inputDisable = false;
      this.buttonName = 'Save';
      this.projectName = '';

      clearInterval(this.interval);
      this.displayProject();
    }
  }

  displayProject() {
    this.count = store.get('projectCount');
    var result;

    for (var i = 0; i < this.count; i++) {
      result = store.get(i);
      this.workarray[i] = store.get(i);
      console.log(this.workarray[i].time);
    }
  }

  calculateTime() {
    // 60 seconds to minute
    if (this.seconds >= 60) {
        this.minutes += 1;
        this.seconds = 0;
    }
    // 60 minutes to hour
    if (this.minutes >= 60) {
        this.hours += 1;
        this.minutes = 0;
    }
  }

  convertToMyFormat() {
    this.hours = Math.floor(this.hours * 1.67);
    this.minutes = Math.floor(this.minutes * 1.67);
    this.seconds = Math.floor(this.minutes * 1.67);
  }

  resetTime() {
    this.hours = 0;
    this.minutes = 0;
    this.seconds = 0;
  }

  displayTime() {
    this.display = this.formatTime(this.hours) +
      ':' + this.formatTime(this.minutes) +
      ':' + this.formatTime(this.seconds);
  }

  formatTime(time) {
    return time.toString().padStart(2, '0');
  }

  saveName() {
    if (this.buttonName === 'Edit') {
      this.inputDisable = false;
      this.buttonName = 'Save';
    } else {
      this.inputDisable = true;
      this.buttonName = 'Edit';
    }
  }

}
