import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddStandupComponent } from './addstandup.component';
import { TranslateModule } from '@ngx-translate/core';

describe('AddStandupComponent', () => {
  let component: AddStandupComponent;
  let fixture: ComponentFixture<AddStandupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddStandupComponent ],
      imports: [
        TranslateModule.forRoot()
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddStandupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});
