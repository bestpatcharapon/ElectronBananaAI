import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfig } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TodayAssistantService {

  constructor(private http: HttpClient) { }

  getTodayTasks(prompt: string) {
    const azureDevOpsToken =
      window.localStorage.getItem(
        AppConfig.environment + '_azuredevops_token'
      );

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Azure-Token': azureDevOpsToken || ''
    });

    return this.http.post<Object>(
      `${AppConfig.assistant_url}/api/v1/ai/summary_azure_tasks`,
      { prompt },
      { headers }
    );
  }

  getTodayTasksStream(prompt: string) {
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
        body: JSON.stringify({ prompt }),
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

            // Assuming Newline Delimited JSON or distinct JSON chunks
            // We split by newlines (if NDJSON) or attempt to parse accumulated buffer
            // Since the user showed a JSON object, it's likely SSE-style or NDJSON.
            // Let's assume standard formatting where each JSON object might be separated or we try to parse.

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
