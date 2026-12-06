import type { ChordSheetAnnotation, ChordSheetDocument, LyricsWithChords } from './types';

export type LyricsDisplayPart =
  | { kind: 'text'; text: string; href?: string }
  | { kind: 'lineBreak' }
  | { kind: 'chord'; label: string };

const pitchClasses: Record<string, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11
};

const majorScale = [0, 2, 4, 5, 7, 9, 11];
const minorScale = [0, 2, 3, 5, 7, 8, 10];
const sharpNoteNames = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const flatNoteNames = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const qualitySuffixes: Record<string, string> = {
  major: '',
  minor: 'm',
  dim: 'dim',
  aug: '+',
  sus2: 'sus2',
  sus4: 'sus4',
  '7': '7',
  maj7: 'maj7',
  m7: 'm7',
  m7b5: 'm7♭5',
  dim7: 'dim7',
  aug7: 'aug7',
  add9: 'add9'
};

function modulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

function getPitchClass(
  root: ChordSheetAnnotation['root'],
  key: ChordSheetDocument['baseKey'],
  semitones: number
): number {
  const tonic = pitchClasses[key.tonic];
  const scale = key.mode === 'major' ? majorScale : minorScale;
  return modulo(tonic + scale[root.degree - 1] + root.accidental + semitones, 12);
}

function getNoteName(pitchClass: number, key: ChordSheetDocument['baseKey'], accidental: number): string {
  const preferFlats = accidental < 0 || (accidental === 0 && key.tonic.includes('b'));
  return (preferFlats ? flatNoteNames : sharpNoteNames)[pitchClass];
}

export function getChordName(
  annotation: ChordSheetAnnotation,
  key: ChordSheetDocument['baseKey'],
  semitones = 0
): string {
  const tonic = pitchClasses[key.tonic];
  if (tonic === undefined) return '';

  const rootName = `${getNoteName(getPitchClass(annotation.root, key, semitones), key, annotation.root.accidental)}${qualitySuffixes[annotation.quality] ?? ''}`;
  const bassName = annotation.bass
    ? `/${getNoteName(getPitchClass(annotation.bass, key, semitones), key, annotation.bass.accidental)}`
    : '';

  return `${rootName}${bassName}`;
}

function splitsSurrogatePair(text: string, offset: number): boolean {
  if (offset <= 0 || offset >= text.length) return false;
  const previous = text.charCodeAt(offset - 1);
  const next = text.charCodeAt(offset);
  return previous >= 0xd800 && previous <= 0xdbff && next >= 0xdc00 && next <= 0xdfff;
}

function safeHref(href?: string): string | undefined {
  if (!href) return undefined;
  try {
    const protocol = new URL(href, 'https://lyrics.invalid').protocol;
    return ['http:', 'https:', 'mailto:'].includes(protocol) ? href : undefined;
  } catch {
    return undefined;
  }
}

function appendText(parts: LyricsDisplayPart[], text: string, href?: string): void {
  text.split('\n').forEach((line, index) => {
    if (index > 0) parts.push({ kind: 'lineBreak' });
    if (line) parts.push(href ? { kind: 'text', text: line, href } : { kind: 'text', text: line });
  });
}

export function getLyricsDisplayParts(
  lyric: LyricsWithChords,
  key: ChordSheetDocument['baseKey'] | null,
  semitones: number
): LyricsDisplayPart[] {
  const parts: LyricsDisplayPart[] = [];
  const annotationsByOffset = new Map<number, ChordSheetAnnotation[]>();
  const transpositionKey = key;

  if (transpositionKey) {
    lyric.chordAnnotations.forEach((annotation) => {
      if (annotation.textOffset > lyric.plainText.length || splitsSurrogatePair(lyric.plainText, annotation.textOffset)) return;
      const annotations = annotationsByOffset.get(annotation.textOffset) ?? [];
      annotations.push(annotation);
      annotationsByOffset.set(annotation.textOffset, annotations);
    });
  }

  const textFragments = lyric.textFragments.length > 0
    ? lyric.textFragments
    : [{ text: lyric.plainText, startOffset: 0 }];

  textFragments.forEach((fragment, fragmentIndex) => {
    const fragmentStart = fragment.startOffset;
    const fragmentEnd = fragmentStart + fragment.text.length;
    const offsets = [...annotationsByOffset.keys()]
      .filter((offset) => offset >= fragmentStart && (
        offset < fragmentEnd || (fragmentIndex === textFragments.length - 1 && offset === fragmentEnd)
      ))
      .sort((left, right) => left - right);
    const href = safeHref(fragment.href);
    let cursor = fragmentStart;

    offsets.forEach((offset) => {
      appendText(parts, fragment.text.slice(cursor - fragmentStart, offset - fragmentStart), href);
      annotationsByOffset.get(offset)?.forEach((annotation) => {
        if (transpositionKey) {
          parts.push({ kind: 'chord', label: getChordName(annotation, transpositionKey, semitones) });
        }
      });
      cursor = offset;
    });

    appendText(parts, fragment.text.slice(cursor - fragmentStart), href);
  });

  return parts;
}