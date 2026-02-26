import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface StreamRequestConfig {
    url: string;
    headers?: Record<string, string>;
    body?: Record<string, unknown>;
    softTimeoutMs?: number;
    hardTimeoutMs?: number;
}

@Injectable({
    providedIn: 'root'
})
export class AiStreamService {

    constructor() { }

    stream(config: StreamRequestConfig): Observable<string> {
        const {
            url,
            headers = {},
            body = {},
            softTimeoutMs = 10000,
            hardTimeoutMs = 30000
        } = config;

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
            }, softTimeoutMs);

            hardTimeoutId = setTimeout(() => {
                if (!isFirstDataReceived) {
                    controller.abort();
                }
            }, hardTimeoutMs);

            fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...headers
                },
                body: JSON.stringify(body),
                signal
            }).then(async (response) => {

                if (!response.ok) {
                    if (softTimeoutId !== null) clearTimeout(softTimeoutId);
                    if (hardTimeoutId !== null) clearTimeout(hardTimeoutId);
                    console.error('Server responded with status:', response.status);
                    observer.error('⚠️ The server is not responding.');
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
                        buffer = lines.pop() || '';

                        for (const line of lines) {
                            if (!line.trim()) continue;
                            try {

                                const cleanLine = line.replace(/^data: /, '').trim();
                                if (cleanLine === '[DONE]') continue;

                                const data = JSON.parse(cleanLine);

                                if (data.type === 'error' && data.error) {
                                    if (softTimeoutId !== null) clearTimeout(softTimeoutId);
                                    if (hardTimeoutId !== null) clearTimeout(hardTimeoutId);
                                    console.error('AI API error:', data.error);
                                    observer.error('⚠️ It is not possible to connect to the AI service at this time.');
                                    return;
                                }

                                if (data.type === 'content_block_delta' && data.delta && data.delta.text) {

                                    if (!isFirstDataReceived) {
                                        if (softTimeoutId !== null) clearTimeout(softTimeoutId);
                                        if (hardTimeoutId !== null) clearTimeout(hardTimeoutId);
                                        isFirstDataReceived = true;

                                        if (hasShownWaiting) {
                                            observer.next('');
                                        }
                                    }
                                    observer.next(data.delta.text);
                                } else if (data.type === 'content_block_stop') {
                                    if (data.index === 0 || data.index === 1) {
                                        observer.next('\n');
                                    }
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
