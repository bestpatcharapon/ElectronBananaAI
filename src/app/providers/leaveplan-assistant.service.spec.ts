import { TestBed } from '@angular/core/testing';

import { LeaveplanAssistantService } from './leaveplan-assistant.service';

describe('LeaveplanAssistantService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: LeaveplanAssistantService = TestBed.get(LeaveplanAssistantService);
    expect(service).toBeTruthy();
  });
});
