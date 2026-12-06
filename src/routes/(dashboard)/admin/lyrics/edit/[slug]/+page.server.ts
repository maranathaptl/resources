import { db } from '#lib/drizzle.ts';
import { songs, lyrics } from '#db/schema.ts'; // adjust to your actual schema path
import { supabase } from '#lib/supabase.ts'; // still needed for Storage — Drizzle has no file storage API
import { desc, eq } from 'drizzle-orm';
import { fail } from '@sveltejs/kit';

export const prerender = false;

export async function load({ params }) {
  const id = Number(params.slug.replaceAll('/', '').split('-').findLast((el: string) => !isNaN(parseInt(el))) || '');

  const lyricsRow = await db
    .select({
      id: lyrics.id,
      file: lyrics.file,
      songId: songs.id,
      songTitle: songs.title,
      songAuthor: songs.author,
    })
    .from(lyrics)
    .innerJoin(songs, eq(lyrics.songId, songs.id))
    .where(eq(lyrics.songId, id))
    .then((rows) => rows[0] ?? null);

  const header = [
    {
      title: lyricsRow.songTitle,
      artist: lyricsRow.songAuthor,
    },
  ];
  const files = await db
    .select({ id: songs.id, title: songs.title })
    .from(songs)
    .orderBy(desc(songs.id));

  return {
    header: header || [],
    files,
    songId: lyricsRow.songId,
    lyricsId: lyricsRow.id,
    lyricsFile: lyricsRow.file,
  };
}

export const actions = {
  default: async ({ request }) => {
    const fromForm = await request.formData();

    const id = Number(fromForm.get('id'));
    const title = fromForm.get('title');
    const artist = fromForm.get('artist');
    const file = fromForm.get('file');

    if (!id) return fail(400, { id, idMissing: true });

    const data = await db.select().from(songs).where(eq(songs.id, id));

    try {
      await db
        .update(songs)
        .set({ title: title as string, author: artist as string })
        .where(eq(songs.id, id));
    } catch (updateError) {
      return fail(500, { error: updateError });
    }

    if (file instanceof File && file.size > 0 && title && artist) {
      const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from('lyrics')
        .upload(`${title.toString().toUpperCase()} (${artist.toString().toUpperCase()}).xml`, file, {
          cacheControl: '3600',
          upsert: true,
          contentType: 'text/xml',
        });

      if (uploadError) return fail(500, { error: uploadError });

      const fromLyricsBucket = supabase
        .storage
        .from('lyrics')
        .getPublicUrl(<string>uploadData?.path);

      try {
        await db
          .insert(lyrics)
          .values({
            songId: id,
            file: fromLyricsBucket.data?.publicUrl,
          })
          .onConflictDoUpdate({
            target: lyrics.songId,
            set: { file: fromLyricsBucket.data?.publicUrl },
          });
      } catch (error) {
        return fail(500, { error });
      }
    }
  },
};