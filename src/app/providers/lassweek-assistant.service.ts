import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfig } from '../../environments/environment';
import { RouteActiveService } from '../route-active.service';
const os = require('os');

@Injectable({
  providedIn: 'root'
})
export class LassweekAssistantService {

  constructor(private http: HttpClient, private routeActiveService: RouteActiveService) { }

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

  getLastWeekTasks() {
    const pastelToken = this.routeActiveService.userToken.value.auth_token;

    const pastelEmail = this.routeActiveService.userProfile.value.email;

    const machineName = this.getMachineName();

    console.log('Pastel Token:', pastelToken);
    console.log('Pastel Email:', pastelEmail);
    console.log('Machine Name:', machineName);

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Pastel-Token': pastelToken || '',
      'Pastel-Email': pastelEmail || ''
    });

    return this.http.post<Object>(
      `${AppConfig.assistant_url}/api/v1/ai/summary_lastweek_tasks`,
      { machine_name: machineName },
      { headers }
    );
  }

  getLastWeekTasksStream() {
    const pastelToken = this.routeActiveService.userToken.value.auth_token;
    const pastelEmail = this.routeActiveService.userProfile.value.email;
    const machineName = this.getMachineName();

    console.log('Streaming Pastel Token:', pastelToken);
    console.log('Streaming Pastel Email:', pastelEmail);
    console.log('Streaming Machine Name:', machineName);

    return new Observable<string>((observer) => {
      const controller = new AbortController();
      const signal = controller.signal;

      fetch(`${AppConfig.assistant_url}/api/v1/ai/summary_lastweek_tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Pastel-Token': pastelToken || '',
          'Pastel-Email': pastelEmail || ''
        },
        body: JSON.stringify({ machine_name: machineName }),
        signal
      }).then(async (response) => {
        if (!response.body) {
          observer.error('No body in response');
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            buffer += chunk;

            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (!line.trim()) continue;
              try {
                const cleanLine = line.replace(/^data: /, '').trim();
                if (cleanLine === '[DONE]') continue;

                const data = JSON.parse(cleanLine);
                if (data.type === 'content_block_delta' && data.delta && data.delta.text) {
                  observer.next(data.delta.text);
                }
              } catch (e) {
                console.warn('Error parsing JSON chunk', e);
              }
            }
          }
          observer.complete();
        } catch (err) {
          observer.error(err);
        }
      }).catch(err => observer.error(err));

      return () => controller.abort();
    });
  }
}
