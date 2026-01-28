import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LastWeekTaskComponent } from './last-week-task.component';

describe('LastWeekTaskComponent', () => {
  let component: LastWeekTaskComponent;
  let fixture: ComponentFixture<LastWeekTaskComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LastWeekTaskComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LastWeekTaskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
