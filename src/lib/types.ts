export type Optional<T> = T|undefined;
export type LyricsXmlFile = string|URL|Request;

export type LyricsHeader = {
  title: string|null,
  author: string|null,
  theme: string|null
}

export type LyricsResult = {
  header: string,
  content: string,
  verseName: string,
  verseOccurrence: number,
  plainText: string,
  textFragments: LyricsTextFragment[]
}

export type LyricsTextFragment = {
  text: string,
  startOffset: number,
  href?: string
}

export type Lyrics = {
  header: LyricsHeader,
  results: LyricsResult[]
}

export type ChordDegree = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type ChordAccidental = -1 | 0 | 1;

export type NashvilleChordRoot = {
  degree: ChordDegree;
  accidental: ChordAccidental;
}

export type ChordSheetAnnotation = {
  verseName: string;
  verseOccurrence: number;
  textOffset: number;
  root: NashvilleChordRoot;
  quality: string;
  bass?: NashvilleChordRoot;
}

export type LyricsWithChords = LyricsResult & {
  chordAnnotations: ChordSheetAnnotation[];
}

export type ChordSheetDocument = {
  version: 1;
  baseKey: { tonic: string; mode: 'major' | 'minor' };
  annotations: ChordSheetAnnotation[];
}