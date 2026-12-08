import { db } from '#lib/drizzle.ts';
import { lyrics, songs } from '#db/schema.ts';
import { desc, eq } from 'drizzle-orm';

export const prerender = false;

export async function load() {
  const songsWithLyrics = await db
    .select({
      songId: songs.id,
      lyricsId: lyrics.id,
      title: songs.title,
      author: songs.author,
    })
    .from(songs)
    .innerJoin(lyrics, eq(lyrics.songId, songs.id))
    .orderBy(desc(songs.id), desc(lyrics.id));

  return { songs: songsWithLyrics };
}