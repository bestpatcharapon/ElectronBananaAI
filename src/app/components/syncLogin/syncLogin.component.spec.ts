import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SyncLoginComponent } from './syncLogin.component';

describe('SyncLoginComponent', () => {
  let component: SyncLoginComponent;
  let fixture: ComponentFixture<SyncLoginComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SyncLoginComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SyncLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
