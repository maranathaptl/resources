import { DOMParser } from 'xmldom';
import type { LyricsResult, LyricsTextFragment } from './types';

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

function appendFragment(fragments: LyricsTextFragment[], text: string, href?: string): void {
  if (!text) return;

  const previous = fragments.at(-1);
  if (previous && previous.href === href) {
    previous.text += text;
    return;
  }

  const startOffset = previous ? previous.startOffset + previous.text.length : 0;
  fragments.push(href === undefined ? { text, startOffset } : { text, startOffset, href });
}

function appendNodeText(node: Node, fragments: LyricsTextFragment[], inheritedHref?: string): void {
  if (node.nodeType === 3 || node.nodeType === 4) {
    appendFragment(fragments, node.nodeValue ?? '', inheritedHref);
    return;
  }
  if (node.nodeType !== 1) return;

  const element = node as Element;
  const tagName = element.tagName.toLowerCase();
  if (tagName === 'br') {
    appendFragment(fragments, '\n', inheritedHref);
    return;
  }

  const link = tagName === 'a' ? element.getAttribute('href') ?? inheritedHref : inheritedHref;
  Array.from(element.childNodes).forEach((child) => appendNodeText(child, fragments, link));
}

function getTextFragments(verse: Element): LyricsTextFragment[] {
  const fragments: LyricsTextFragment[] = [];
  const lines = Array.from(verse.getElementsByTagName('line'));

  if (lines.length > 0) {
    lines.forEach((line, index) => {
      if (index > 0) appendFragment(fragments, '\n');
      Array.from(line.childNodes).forEach((child) => appendNodeText(child, fragments));
    });
  } else {
    Array.from(verse.childNodes).forEach((child) => appendNodeText(child, fragments));
  }

  return fragments;
}

export function parseXmlText(text: string) {
  const results: LyricsResult[] = [];
  const header: { title: string | null; author: string | null; theme: string | null }[] = [];

  const document = new DOMParser().parseFromString(text, 'text/xml');
  const title = document.getElementsByTagName('title');
  const author = document.getElementsByTagName('author');
  const theme = document.getElementsByTagName('theme');
  const verses = Array.from(document.getElementsByTagName('verse'));
  const occurrences = new Map<string, number>();

  header.push({
    title: title[0]?.textContent ?? null,
    author: author[0]?.textContent ?? null,
    theme: theme[0]?.textContent ?? null
  });

  verses.forEach((verse) => {
    const verseName = verse.getAttribute('name') ?? '';
    const verseOccurrence = occurrences.get(verseName) ?? 0;
    const textFragments = getTextFragments(verse);
    occurrences.set(verseName, verseOccurrence + 1);
    results.push({
      header: parseHeader(verseName),
      content: filterContent(verse.childNodes),
      verseName,
      verseOccurrence,
      plainText: textFragments.map((fragment) => fragment.text).join(''),
      textFragments
    });
  });

  return { header, results };
}

export async function parseXml(file: string) {
  const response = await fetch(file);
  return parseXmlText(await response.text());
}