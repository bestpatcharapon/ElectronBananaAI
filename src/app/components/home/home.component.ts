import { Component, OnInit } from '@angular/core';
const Store = require('../../../../store.js');

const store = new Store({
  configName: 'projectTimer',
  defaults: {
    projectName: 'StopWatch'
  }
});

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  private running: boolean;
  private display;
  private interval;

  private hours;
  private minutes;
  private seconds;

  private projectName: string;
  private inputDisable: boolean;
  private buttonName: string;

  constructor() {}

  ngOnInit() {
    this.inputDisable = false;
    this.running = false;
    this.buttonName = 'Save';
    this.resetTime();
    this.displayTime();
  }

  startTimer() {
    if (!this.running) {
      this.running = true;
      this.interval = setInterval( r => {
        this.seconds += 1;
        this.calculateTime();
        this.displayTime();
      }, 1000);
    }
  }

  pauseTimer() {
    this.running = false;
    clearInterval(this.interval);
  }

  stopTimer() {
    // Save Name and Time
    store.set(this.projectName, this.display);

    // Timer Field
    this.running = false;
    this.resetTime();
    this.displayTime();
    
    // Input Field
    this.inputDisable = false;
    this.buttonName = 'Save';
    this.projectName = '';

    clearInterval(this.interval);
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
    if (this.buttonName === 'Edit'){
      this.inputDisable = false;
      this.buttonName = 'Save';
    } else {
      this.inputDisable = true;
      this.buttonName = 'Edit';
    }
  }

}
