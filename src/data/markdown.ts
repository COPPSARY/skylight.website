import { marked } from 'marked';

/** Release notes as a page. Each version has its own h2, so headings inside go below it.
 *  Whoever writes them does not know this page: a picture may lack its words, and
 *  what can be wider than a phone has to be in reach of the keyboard. */
export const html = (text: string) =>
  (marked.parse(text.replace(/^\*\*(.+)\*\*$/gm, '### $1'), { async: false }) as string)
    .replace(/<(\/?)h[1-6]\b/g, '<$1h3')
    .replace(/<img\b(?![^>]*\balt=)/g, '<img alt=""')
    .replace(/<(table|pre)\b/g, '<$1 tabindex="0"');

/** One line of them, without a paragraph around it. */
export const line = (text: string) => marked.parseInline(text, { async: false }) as string;
