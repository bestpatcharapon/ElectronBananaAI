import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfig } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TodayAssistantService {

  constructor(private http: HttpClient) { }

  getTodayTasksStream() {
    const azureDevOpsToken = window.localStorage.getItem(AppConfig.environment + '_azuredevops_token');

    return new Observable<string>((observer) => {
      const controller = new AbortController();
      const signal = controller.signal;

      fetch(`${AppConfig.assistant_url}/api/v1/ai/summary_azure_tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Azure-Token': azureDevOpsToken || ''
        },
        body: JSON.stringify({}),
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
            buffer = lines.pop() || ''; // Keep the last incomplete part

            for (const line of lines) {
              if (!line.trim()) continue;
              try {
                // Remove "data: " prefix if it's SSE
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
