import type { ChordSheetDocument, LyricsResult, LyricsWithChords, NashvilleChordRoot } from './types';

export const CHORD_TONICS = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'] as const;

export const CHORD_QUALITIES = [
  { value: 'major', label: 'Major' },
  { value: 'minor', label: 'Minor' },
  { value: 'dim', label: 'Diminished' },
  { value: 'aug', label: 'Augmented' },
  { value: 'sus2', label: 'Suspended 2' },
  { value: 'sus4', label: 'Suspended 4' },
  { value: '7', label: 'Dominant 7' },
  { value: 'maj7', label: 'Major 7' },
  { value: 'm7', label: 'Minor 7' },
  { value: 'm7b5', label: 'Half-diminished 7' },
  { value: 'dim7', label: 'Diminished 7' },
  { value: 'aug7', label: 'Augmented 7' },
  { value: 'add9', label: 'Add 9' }
] as const;

const validTonics = new Set<string>(CHORD_TONICS);
const validQualities = new Set<string>(CHORD_QUALITIES.map(({ value }) => value));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isChordRoot(value: unknown): value is NashvilleChordRoot {
  if (!isRecord(value)) return false;
  return typeof value.degree === 'number' && Number.isInteger(value.degree) && value.degree >= 1 && value.degree <= 7 &&
    typeof value.accidental === 'number' && [-1, 0, 1].includes(value.accidental);
}

export function isChordSheetDocument(value: unknown): value is ChordSheetDocument {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.baseKey) || !Array.isArray(value.annotations)) return false;
  if (typeof value.baseKey.tonic !== 'string' || !validTonics.has(value.baseKey.tonic)) return false;
  if (value.baseKey.mode !== 'major' && value.baseKey.mode !== 'minor') return false;
  if (value.annotations.length > 1000) return false;

  return value.annotations.every((candidate) => {
    if (!isRecord(candidate)) return false;
    return typeof candidate.verseName === 'string' && candidate.verseName.length > 0 && candidate.verseName.length <= 100 &&
      Number.isSafeInteger(candidate.verseOccurrence) && Number(candidate.verseOccurrence) >= 0 &&
      Number.isSafeInteger(candidate.textOffset) && Number(candidate.textOffset) >= 0 &&
      isChordRoot(candidate.root) && typeof candidate.quality === 'string' && validQualities.has(candidate.quality) &&
      (candidate.bass === undefined || isChordRoot(candidate.bass));
  });
}

export function mapChordAnnotations(
  verses: LyricsResult[],
  document: ChordSheetDocument | null
): LyricsWithChords[] {
  return verses.map((verse) => ({
    ...verse,
    chordAnnotations: document?.annotations.filter((annotation) =>
      annotation.verseName === verse.verseName && annotation.verseOccurrence === verse.verseOccurrence
    ) ?? []
  }));
}