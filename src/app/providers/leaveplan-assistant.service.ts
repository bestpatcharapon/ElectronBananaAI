import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfig } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LeaveplanAssistantService {

  constructor(private http: HttpClient) { }

  checkLeave(date: string) {
    const m365Token = localStorage.getItem(
      AppConfig.environment + '_mstoken'
    );

    const azureToken = localStorage.getItem(
      AppConfig.environment + '_azuredevops_token'
    );

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'M365-Token': m365Token || '',
      'Azure-Token': azureToken || ''
    });

    return this.http.post(
      `${AppConfig.assistant_url}/api/v1/ai/check_leave_plan`,
      { date },
      { headers }
    );
  }

  checkLeaveStream(date: string): Observable<string> {
    const m365Token = localStorage.getItem(
      AppConfig.environment + '_mstoken'
    );

    const azureToken = localStorage.getItem(
      AppConfig.environment + '_azuredevops_token'
    );

    console.log('Streaming Leave Check - Date:', date);
    console.log('Streaming Leave Check - M365 Token:', m365Token);
    console.log('Streaming Leave Check - Azure Token:', azureToken);

    return new Observable<string>((observer) => {
      const controller = new AbortController();
      const signal = controller.signal;

      fetch(`${AppConfig.assistant_url}/api/v1/ai/check_leave_plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'M365-Token': m365Token || '',
          'Azure-Token': azureToken || ''
        },
        body: JSON.stringify({ date }),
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
