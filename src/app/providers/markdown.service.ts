import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class MarkdownService {

    constructor() { }

    parseMarkdown(text: string): string {
        if (!text) return '';

        let html = text.trim();

        html = html.replace(/(\n\s*){2,}/g, '\n\n');

        html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

        html = html.replace(/(^|\n)---(\n|$)/g, '$1<hr>$2');

        html = html.replace(/(^|\n)(- .+(?:\n- .+)*)/g,
            (_match, prefix, listBlock) => {
                const items = listBlock
                    .split('\n')
                    .map(line => line.replace(/^- (.+)/, '<li>$1</li>'))
                    .join('');
                return prefix + '<ul>' + items + '</ul>';
            }
        );

        const blocks = html.split('\n\n');

        html = blocks
            .map(block => {
                if (block.startsWith('<ul>') || block.startsWith('<hr')) {
                    return block;
                }

                block = block.replace(/\n/g, '<br>');

                return `<p>${block}</p>`;
            })
            .join('');

        return html;
    }

}
