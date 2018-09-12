import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddTrackTimeComponent } from './addtracktime.component';
import { TranslateModule } from '@ngx-translate/core';

describe('AddTrackTimeComponent', () => {
  let component: AddTrackTimeComponent;
  let fixture: ComponentFixture<AddTrackTimeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddTrackTimeComponent ],
      imports: [
        TranslateModule.forRoot()
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTrackTimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render title in a h1 tag', async(() => {
    const compiled = fixture.debugElement.nativeElement;
    expect(compiled.querySelector('h1').textContent).toContain('PAGES.HOME.TITLE');
  }));
});
