import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../environments/environment';
import { RouteActiveService } from '../route-active.service';
import { AiStreamService } from './ai-stream.service';
const os = require('os');

@Injectable({
  providedIn: 'root'
})
export class LastweekAssistantService {

  constructor(
    private aiStreamService: AiStreamService,
    private routeActiveService: RouteActiveService
  ) { }

  private getMachineName(): string {
    let machineName = window.localStorage.getItem(AppConfig.environment + '_machine_name');
    if (!machineName || machineName === 'null' || machineName === 'undefined') {
      try {
        machineName = os.hostname();
      } catch (e) {
        machineName = 'Unknown';
      }
    }
    return machineName || 'Unknown';
  }

  getLastWeekTasksStream(): Observable<string> {
    const pastelToken = this.routeActiveService.userToken.value.auth_token;
    const pastelEmail = this.routeActiveService.userProfile.value.email;
    const machineName = this.getMachineName();

    return this.aiStreamService.stream({
      url: `${AppConfig.assistant_url}/api/v1/ai/summary_lastweek_tasks`,
      headers: {
        'Pastel-Token': pastelToken || '',
        'Pastel-Email': pastelEmail || ''
      },
      body: { machine_name: machineName },
      softTimeoutMs: 10000,
      hardTimeoutMs: 30000
    });
  }
}
