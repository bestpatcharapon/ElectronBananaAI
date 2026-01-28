import { TestBed } from '@angular/core/testing';

import { LassweekAssistantService } from './lassweek-assistant.service';

describe('LassweekAssistantService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: LassweekAssistantService = TestBed.get(LassweekAssistantService);
    expect(service).toBeTruthy();
  });
});
