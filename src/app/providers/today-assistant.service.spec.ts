import { TestBed } from '@angular/core/testing';

import { TodayAssistantService } from './today-assistant.service';

describe('TodayAssistantService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: TodayAssistantService = TestBed.get(TodayAssistantService);
    expect(service).toBeTruthy();
  });
});
