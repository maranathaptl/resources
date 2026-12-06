import { error } from '@sveltejs/kit';
import { db } from '#lib/drizzle.ts';
import { chordSheets, lyrics, songs, references, resourcesLinks } from '#db/schema.ts';
import { getLyricsUrl, getSheetMusicUrl } from '#lib/helpers.ts';
import { isChordSheetDocument, mapChordAnnotations } from '#lib/chord-sheet.ts';
import { parseXml } from '#lib/xml-parser.ts';
import { eq } from 'drizzle-orm';

export const prerender = false;

export async function load({ params }) {
  const _id = Number(params.slug.replaceAll('/', '').split('-').findLast((el: string) => !isNaN(parseInt(el))) || '');

  const lyricsRow = await db
    .select({
      id: lyrics.id,
      file: lyrics.file,
      songTitle: songs.title,
      songAuthor: songs.author,
    })
    .from(lyrics)
    .innerJoin(songs, eq(lyrics.songId, songs.id))
    .where(eq(lyrics.songId, _id))
    .then((rows) => rows[0] ?? null);

  if (!lyricsRow) error(404, 'Lyrics not found');

  const referencesData = await db
    .select()
    .from(references)
    .where(eq(references.lyricsId, lyricsRow.id));

  const linkedReferences = await db
    .select()
    .from(resourcesLinks)
    .where(eq(resourcesLinks.lyricsId, lyricsRow.id))
    .then((rows) => rows[0] ?? null);

  const storedSheet = await db
    .select({ document: chordSheets.document })
    .from(chordSheets)
    .where(eq(chordSheets.lyricsId, lyricsRow.id))
    .then((rows) => rows[0] ?? null);

  let finalLinkedReferences;

  if (!linkedReferences) {
    finalLinkedReferences = null;
  } else {
    finalLinkedReferences = {
      lyrics: await getLyricsUrl(linkedReferences.lyricsId),
      sheet_music: await getSheetMusicUrl(linkedReferences.sheetMusicId),
    };
  }

  const parsedLyrics = await parseXml(lyricsRow.file);
  const chordSheet = isChordSheetDocument(storedSheet?.document) ? storedSheet.document : null;
  const lyricsWithChords = mapChordAnnotations(parsedLyrics.results, chordSheet);
  const header = [
    {
      title: lyricsRow.songTitle,
      artist: lyricsRow.songAuthor,
    },
  ];

  return {
    header: header || [],
    lyrics: lyricsWithChords || [],
    chordSheet,
    references: referencesData || [],
    linkedReferences: finalLinkedReferences,
    lyricsId: lyricsRow.id,
    lyricsFile: lyricsRow.file,
  };
}