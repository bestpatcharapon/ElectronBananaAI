import { Component, OnInit } from '@angular/core';
import { RouteActiveService } from '../../../route-active.service';
import { LeaveplanAssistantService } from '../../../providers/leaveplan-assistant.service';

@Component({
  selector: 'app-leave-plan',
  templateUrl: './leave-plan.component.html',
  styleUrls: ['./leave-plan.component.scss']
})
export class LeavePlanComponent implements OnInit {

  today: Date = new Date();
  currentYear!: number;
  currentMonth!: number;
  calendarDays: (number | null)[] = [];
  selectedDate: Date | null = null;

  monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  dayNames = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  yearRange: number[] = [];

  constructor(private routeActiveService: RouteActiveService,
    private leaveplanAssistantService: LeaveplanAssistantService
  ) { }

  ngOnInit(): void {
    this.currentYear = this.today.getFullYear();
    this.currentMonth = this.today.getMonth();

    //ช่วงปี
    const startYear = this.currentYear;
    const endYear = this.currentYear + 5;

    for (let y = startYear; y <= endYear; y++) {
      this.yearRange.push(y);
    }

    this.generateCalendar();
  }

  onMonthYearChange(): void {
    this.generateCalendar();
  }

  generateCalendar(): void {
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    const daysInMonth = lastDay.getDate();

    let firstDayOfWeek = firstDay.getDay();
    // Monday = 0
    firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

    this.calendarDays = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      this.calendarDays.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      this.calendarDays.push(day);
    }
  }

  get minYear(): number {
    return this.yearRange[0];
  }

  get maxYear(): number {
    return this.yearRange[this.yearRange.length - 1];
  }


  previousMonth(): void {

    if (this.currentMonth === 0 && this.currentYear === this.minYear) {
      return;
    }
    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }
    this.generateCalendar();
  }

  nextMonth(): void {
    if (this.currentMonth === 11 && this.currentYear === this.maxYear) {
      return;
    }
    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }
    this.generateCalendar();
  }

  isToday(day: number | null): boolean {
    if (day === null) return false;

    const today = new Date();

    return (
      day === today.getDate() &&
      this.currentMonth === today.getMonth() &&
      this.currentYear === today.getFullYear()
    );
  }

  isPastDate(day: number | null): boolean {
    if (!day) return true;

    const date = new Date(this.currentYear, this.currentMonth, day);

    // ตัดเวลาออก เพื่อเทียบแค่วันที่
    const today = new Date(
      this.today.getFullYear(),
      this.today.getMonth(),
      this.today.getDate()
    );

    return date < today;
  }

  selectDate(day: number | null) {
    if (!day || this.isPastDate(day)) {
      return;
    }

    this.selectedDate = new Date(
      this.currentYear,
      this.currentMonth,
      day
    );
  }

  isSelectedDate(day: number | null): boolean {
    if (!day || !this.selectedDate) return false;

    return this.selectedDate.getDate() === day &&
      this.selectedDate.getMonth() === this.currentMonth &&
      this.selectedDate.getFullYear() === this.currentYear;
  }

  confirmDate(): void {
    if (!this.selectedDate) {
      alert('กรุณาเลือกวันที่ต้องการลา');
      return;
    }

    const yyyy = this.selectedDate.getFullYear();
    const mm = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
    const dd = String(this.selectedDate.getDate()).padStart(2, '0');

    const formattedDate = `${yyyy}-${mm}-${dd}`;

    // เก็บวันที่ที่เลือกไว้ใน RouteActiveService
    this.routeActiveService.selectedLeaveDate.next(this.selectedDate);

    // เก็บวันที่ส่ง formatted date เพื่อให้ leave-status ส่ง request
    this.routeActiveService.leaveResult.next({ date: formattedDate });

    // ไปหน้า leave-status
    this.routeActiveService.changeRoute('leave-status');
  }

  onBack(): void {
    this.routeActiveService.changeRoute('Assistant');
  }
}
