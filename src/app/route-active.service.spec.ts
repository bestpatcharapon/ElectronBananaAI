import { TestBed, inject } from '@angular/core/testing';

import { RouteActiveService } from './route-active.service';

describe('RouteActiveService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RouteActiveService]
    });
  });

  it('should be created', inject([RouteActiveService], (service: RouteActiveService) => {
    expect(service).toBeTruthy();
  }));
});
