import { DOMParser } from 'xmldom';
import type { LyricsResult } from './types';

function filterContent(childNodes: NodeListOf<ChildNode>): string {
  return Array.from(childNodes).map((node) => node.toString()).join(' ').replaceAll('\'\\n      \'', '');
}

function parseHeader(header: string|null): string {
  if (!header) return '';
  const mapping: Record<string, string> = {
    'v': 'V',
    'c': 'CHO. ',
    'b': 'BRIDGE ',
    'p': 'PRE-CHO. ',
    'i': 'INTRO ',
    'e': 'ENDING ',
    'o': '',
  };
  return header.replace(/v|c/g, (match) => mapping[match]);
}

export function parseXmlText(text: string) {
  const results: LyricsResult[] = [];
  const header: { title: string | null; author: string | null; theme: string | null }[] = [];

  const document = new DOMParser().parseFromString(text, 'text/xml');
  const title = document.getElementsByTagName('title');
  const author = document.getElementsByTagName('author');
  const theme = document.getElementsByTagName('theme');
  const verses = Array.from(document.getElementsByTagName('verse'));

  header.push({
    title: title[0]?.textContent ?? null,
    author: author[0]?.textContent ?? null,
    theme: theme[0]?.textContent ?? null
  });

  verses.forEach((verse) => {
    const verseName = verse.getAttribute('name') ?? '';
    results.push({
      header: parseHeader(verseName),
      content: filterContent(verse.childNodes)
    });
  });

  return { header, results };
}

export async function parseXml(file: string) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`Unable to fetch lyrics: HTTP ${response.status}`);
  return parseXmlText(await response.text());
}