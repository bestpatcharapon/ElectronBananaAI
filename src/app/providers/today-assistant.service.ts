import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../environments/environment';
import { AiStreamService } from './ai-stream.service';

@Injectable({
  providedIn: 'root'
})
export class TodayAssistantService {

  constructor(private aiStreamService: AiStreamService) { }

  getTodayTasksStream(): Observable<string> {
    const azureDevOpsToken = window.localStorage.getItem(AppConfig.environment + '_azuredevops_token');

    return this.aiStreamService.stream({
      url: `${AppConfig.assistant_url}/api/v1/ai/summary_azure_tasks`,
      headers: {
        'Azure-Token': azureDevOpsToken || ''
      },
      body: {},
      softTimeoutMs: 10000,
      hardTimeoutMs: 30000
    });
  }
}
