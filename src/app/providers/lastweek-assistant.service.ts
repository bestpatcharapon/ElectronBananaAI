import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfig } from '../../environments/environment';
import { RouteActiveService } from '../route-active.service';
const os = require('os');

@Injectable({
  providedIn: 'root'
})
export class LastweekAssistantService {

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

  getLastWeekTasksStream() {
    const pastelToken = this.routeActiveService.userToken.value.auth_token;
    const pastelEmail = this.routeActiveService.userProfile.value.email;
    const machineName = this.getMachineName();

    return new Observable<string>((observer) => {
      const controller = new AbortController();
      const signal = controller.signal;
      let isFirstDataReceived = false;
      let hasShownWaiting = false;
      let softTimeoutId: ReturnType<typeof setTimeout> = null;
      let hardTimeoutId: ReturnType<typeof setTimeout> = null;

      const handleError = (err: unknown) => {
        clearTimeout(softTimeoutId);
        clearTimeout(hardTimeoutId);
        console.error('Stream error:', err);

        if (err instanceof Error && err.name === 'AbortError') {
          observer.error('⏳ Server is taking too long. Please try again.');
        } else {
          observer.error('🔌 Unable to connect to the server. Please try again.');
        }
      };

      // Soft timeout
      softTimeoutId = setTimeout(() => {
        if (!isFirstDataReceived) {
          hasShownWaiting = true;
          observer.next('It may take time. Please wait...');
        }
      }, 5000);

      // Hard timeout
      hardTimeoutId = setTimeout(() => {
        if (!isFirstDataReceived) {
          controller.abort();
        }
      }, 10000);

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
        // check HTTP status
        if (!response.ok) {
          clearTimeout(softTimeoutId);
          clearTimeout(hardTimeoutId);
          observer.error(`Server error: ${response.status} ${response.statusText}`);
          return;
        }

        if (!response.body) {
          clearTimeout(softTimeoutId);
          clearTimeout(hardTimeoutId);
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
                  // clear timeout if get first chunk
                  if (!isFirstDataReceived) {
                    clearTimeout(softTimeoutId);
                    clearTimeout(hardTimeoutId);
                    isFirstDataReceived = true;

                    if (hasShownWaiting) {
                      observer.next('');
                    }
                  }
                  observer.next(data.delta.text);
                }
              } catch (e) {
                console.warn('Error parsing JSON chunk', e);
              }
            }
          }
          clearTimeout(softTimeoutId);
          clearTimeout(hardTimeoutId);
          observer.complete();
        } catch (err) {
          handleError(err);
        }
      }).catch(err => {
        handleError(err);
      });

      return () => {
        clearTimeout(softTimeoutId);
        clearTimeout(hardTimeoutId);
        controller.abort();
      };
    });
  }
}
