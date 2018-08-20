import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  private running;
  private display;
  private interval;

  private hours;
  private minutes;
  private seconds;

  constructor() {}

  ngOnInit() {
    this.running = false;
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
    this.running = false;
    this.resetTime();
    this.displayTime();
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

}
