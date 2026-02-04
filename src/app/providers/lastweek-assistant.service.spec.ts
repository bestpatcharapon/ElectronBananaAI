import { TestBed } from '@angular/core/testing';

import { LastweekAssistantService } from './lastweek-assistant.service';

describe('LastweekAssistantService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: LastweekAssistantService = TestBed.get(LastweekAssistantService);
    expect(service).toBeTruthy();
  });
});
