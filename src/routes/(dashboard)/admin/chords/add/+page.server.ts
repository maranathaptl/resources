import { fail, redirect } from '@sveltejs/kit';
import { asc, eq } from 'drizzle-orm';
import { chordSheets, lyrics, songs } from '../../../../../database/schema.ts';
import { db } from '../../../../../lib/drizzle.ts';
import { isChordSheetDocument } from '../../../../../lib/chord-sheet.ts';
import { parseXml } from '../../../../../lib/xml-parser.ts';

export const prerender = false;

export async function load({ url }) {
  const requestedLyricId = Number(url.searchParams.get('lyricId'));
  const lyricsOptions = await db
    .select({ id: lyrics.id, title: songs.title, author: songs.author })
    .from(lyrics)
    .innerJoin(songs, eq(lyrics.songId, songs.id))
    .orderBy(asc(songs.title), asc(lyrics.id));

  const selectedLyric = Number.isSafeInteger(requestedLyricId) && requestedLyricId > 0
    ? await db
      .select({ id: lyrics.id, file: lyrics.file, title: songs.title, author: songs.author })
      .from(lyrics)
      .innerJoin(songs, eq(lyrics.songId, songs.id))
      .where(eq(lyrics.id, requestedLyricId))
      .then((rows) => rows[0] ?? null)
    : null;

  if (!selectedLyric) {
    return {
      lyricOptions: lyricsOptions.map(({ id, title, author }) => ({
        value: String(id),
        label: `${title ?? 'Untitled'} — ${author ?? 'Unknown artist'}`
      })),
      selectedLyric: null,
      selectedLyricId: null,
      verses: [],
      chordSheet: null,
      saved: false
    };
  }

  const [parsedLyrics, existingSheet] = await Promise.all([
    parseXml(selectedLyric.file),
    db.select({ document: chordSheets.document })
      .from(chordSheets)
      .where(eq(chordSheets.lyricsId, selectedLyric.id))
      .then((rows) => rows[0] ?? null)
  ]);

  return {
    lyricOptions: lyricsOptions.map(({ id, title, author }) => ({
      value: String(id),
      label: `${title ?? 'Untitled'} — ${author ?? 'Unknown artist'}`,
      selected: id === selectedLyric.id
    })),
    selectedLyric: {
      id: selectedLyric.id,
      title: selectedLyric.title,
      author: selectedLyric.author
    },
    selectedLyricId: selectedLyric.id,
    verses: parsedLyrics.results,
    chordSheet: existingSheet?.document ?? null,
    saved: url.searchParams.get('saved') === '1'
  };
}

export const actions = {
  default: async ({ request }) => {
    const formData = await request.formData();
    const rawLyricId = formData.get('lyricsId');
    const rawDocument = formData.get('document');
    const lyricId = Number(rawLyricId);

    if (typeof rawLyricId !== 'string' || !Number.isSafeInteger(lyricId) || lyricId <= 0) {
      return fail(400, { error: 'Select an existing lyric before saving.' });
    }
    if (typeof rawDocument !== 'string' || rawDocument.length > 250_000) {
      return fail(400, { error: 'The chord sheet is missing or too large.' });
    }

    let document: unknown;
    try {
      document = JSON.parse(rawDocument);
    } catch {
      return fail(400, { error: 'The chord sheet data is not valid JSON.' });
    }

    if (!isChordSheetDocument(document)) {
      return fail(400, { error: 'The chord sheet contains invalid keys, chord values, or offsets.' });
    }

    const lyricExists = await db
      .select({ id: lyrics.id })
      .from(lyrics)
      .where(eq(lyrics.id, lyricId))
      .then((rows) => rows.length > 0);

    if (!lyricExists) return fail(404, { error: 'The selected lyric no longer exists.' });

    try {
      await db.insert(chordSheets)
        .values({ lyricsId: lyricId, document })
        .onConflictDoUpdate({
          target: chordSheets.lyricsId,
          set: { document }
        });
    } catch (error) {
      console.error(error);
      return fail(500, { error: 'Unable to save the chord sheet. Please try again.' });
    }

    redirect(303, `/admin/chords/add?lyricId=${lyricId}&saved=1`);
  }
};