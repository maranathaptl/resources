import { db } from '#lib/drizzle.ts';
import { songs, lyrics } from '#db/schema.ts';
import { supabase } from '#lib/supabase.ts';
import { and, or, ilike, eq, desc, sql } from 'drizzle-orm';
import { fail } from '@sveltejs/kit';

export const prerender = false;

export async function load({ url }) {
  const urlQuery = url.searchParams.get('q') || '';
  const separator = '@';
  const separatorIndex = urlQuery.indexOf(separator);

  const title = separatorIndex !== -1 ? urlQuery.substring(0, separatorIndex - 1).trim() : urlQuery.trim();
  const artist = separatorIndex !== -1 ? urlQuery.substring(separatorIndex + 2).trim() : urlQuery.trim();

  const searchCondition = !urlQuery
    ? undefined
    : separatorIndex !== -1
      ? and(ilike(songs.title, `%${title}%`), ilike(songs.author, `%${artist}%`))
      : or(ilike(songs.title, `%${urlQuery}%`), ilike(songs.author, `%${urlQuery}%`));

  const data = await db
    .select()
    .from(songs)
    .where(searchCondition)
    .orderBy(desc(songs.id));

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(songs)
    .where(searchCondition);

  return {
    files: data ?? [],
    count: count ?? 0,
  };
}

export const actions = {
  default: async ({ request }) => {
    const fromForm = await request.formData();

    const title = fromForm.get('title')?.toString().trim();
    const artist = fromForm.get('artist')?.toString().trim();
    const category = fromForm.get('category')?.toString().trim();
    const file = fromForm.get('file');

    if (!title) return fail(400, { title, titleMissing: true });
    if (!artist) return fail(400, { artist, artistMissing: true });
    if (!category) return fail(400, { category, categoryMissing: true });
    if (!file) return fail(400, { file, fileMissing: true });

    let existingSong;
    try {
      existingSong = await db
        .select({ id: songs.id })
        .from(songs)
        .where(and(ilike(songs.title, title), ilike(songs.author, artist)))
        .then((rows) => rows[0] ?? null);
    } catch (lookupError) {
      console.error(lookupError);
      return fail(500, { message: 'Failed to look up existing song.' });
    }

    const filename = `${title.toUpperCase()} (${artist.toUpperCase()}).xml`;

    const { error: uploadError } = await supabase
      .storage
      .from('lyrics')
      .upload(filename, file, {
        cacheControl: '3600',
        upsert: true,
        contentType: 'text/xml',
      });

    if (uploadError) {
      console.error(uploadError);
      return fail(500, { message: 'Failed to upload lyrics file.' });
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from('lyrics').getPublicUrl(filename);

    let songId: number;

    if (existingSong) {
      // Case 3: exact title+artist match already exists — just update it
      songId = Number(existingSong.id);

      try {
        await db.update(songs).set({ category }).where(eq(songs.id, songId));
      } catch (updateError) {
        console.error(updateError);
        return fail(500, { message: 'Failed to update song.' });
      }
    } else {
      // Cases 1 & 2: no song, OR title exists but artist/version differs — new row
      try {
        const [songData] = await db
          .insert(songs)
          .values({ title, author: artist, category })
          .returning({ id: songs.id });

        songId = songData.id;
      } catch (songError) {
        console.error(songError);
        return fail(500, { message: 'Failed to insert song.' });
      }
    }

    // Lyrics row: update if one already exists for this song, otherwise insert
    const existingLyrics = await db
      .select({ id: lyrics.id })
      .from(lyrics)
      .where(eq(lyrics.songId, songId))
      .then((rows) => rows[0] ?? null);

    if (existingLyrics) {
      try {
        await db.update(lyrics).set({ file: publicUrl }).where(eq(lyrics.id, existingLyrics.id));
      } catch (lyricsUpdateError) {
        console.error(lyricsUpdateError);
        return fail(500, { message: 'Failed to update lyrics record.' });
      }
    } else {
      try {
        await db.insert(lyrics).values({ file: publicUrl, songId });
      } catch (lyricsInsertError) {
        console.error(lyricsInsertError);
        return fail(500, { message: 'Failed to insert lyrics record.' });
      }
    }

    return { success: true };
  },
};