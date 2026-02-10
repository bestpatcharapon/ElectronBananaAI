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
      let isFirstDataReceived = false;
      let hasShownWaiting = false;
      let softTimeoutId: ReturnType<typeof setTimeout> | null = null;
      let hardTimeoutId: ReturnType<typeof setTimeout> | null = null;

      const handleError = (err: unknown) => {
        if (softTimeoutId !== null) clearTimeout(softTimeoutId);
        if (hardTimeoutId !== null) clearTimeout(hardTimeoutId);
        console.error('Stream error:', err);

        if (err instanceof Error && err.name === 'AbortError') {
          observer.error('⏳ Server is taking too long. Please try again.');
        } else {
          observer.error('🔌 Unable to connect to the server. Please try again.');
        }
      };

      softTimeoutId = setTimeout(() => {
        if (!isFirstDataReceived) {
          hasShownWaiting = true;
          observer.next('It may take time. Please wait...');
        }
      }, 5000);

      hardTimeoutId = setTimeout(() => {
        if (!isFirstDataReceived) {
          controller.abort();
        }
      }, 10000);

      fetch(`${AppConfig.assistant_url}/api/v1/ai/summary_azure_tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Azure-Token': azureDevOpsToken || ''
        },
        body: JSON.stringify({}),
        signal
      }).then(async (response) => {
        // Check HTTP status
        if (!response.ok) {
          if (softTimeoutId !== null) clearTimeout(softTimeoutId);
          if (hardTimeoutId !== null) clearTimeout(hardTimeoutId);
          observer.error(`Server error: ${response.status} ${response.statusText}`);
          return;
        }

        if (!response.body) {
          if (softTimeoutId !== null) clearTimeout(softTimeoutId);
          if (hardTimeoutId !== null) clearTimeout(hardTimeoutId);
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
                  // clear timeout if get first chunk
                  if (!isFirstDataReceived) {
                    if (softTimeoutId !== null) clearTimeout(softTimeoutId);
                    if (hardTimeoutId !== null) clearTimeout(hardTimeoutId);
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
          if (softTimeoutId !== null) clearTimeout(softTimeoutId);
          if (hardTimeoutId !== null) clearTimeout(hardTimeoutId);
          observer.complete();
        } catch (err) {
          handleError(err);
        }
      }).catch(err => handleError(err));

      return () => {
        if (softTimeoutId !== null) clearTimeout(softTimeoutId);
        if (hardTimeoutId !== null) clearTimeout(hardTimeoutId);
        controller.abort();
      };
    });
  }
}
