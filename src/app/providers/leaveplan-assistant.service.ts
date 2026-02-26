import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../environments/environment';
import { AiStreamService } from './ai-stream.service';

@Injectable({
  providedIn: 'root'
})
export class LeaveplanAssistantService {

  constructor(private aiStreamService: AiStreamService) { }

  checkLeaveStream(date: string): Observable<string> {
    const m365Token = localStorage.getItem(AppConfig.environment + '_mstoken');
    const azureToken = localStorage.getItem(AppConfig.environment + '_azuredevops_token');

    return this.aiStreamService.stream({
      url: `${AppConfig.assistant_url}/api/v1/ai/check_leave_plan`,
      headers: {
        'M365-Token': m365Token || '',
        'Azure-Token': azureToken || ''
      },
      body: { date },
      softTimeoutMs: 10000,
      hardTimeoutMs: 30000
    });
  }
}
