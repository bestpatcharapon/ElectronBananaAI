import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SandclockAssistantComponent } from './sandclock-assistant.component';

describe('SandclockAssistantComponent', () => {
  let component: SandclockAssistantComponent;
  let fixture: ComponentFixture<SandclockAssistantComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SandclockAssistantComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SandclockAssistantComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
