import { supabase } from '$lib/supabase';
import { fail } from '@sveltejs/kit';

export const prerender = false;
let metaData = {};

export async function load({ params }) {
  const id = params.slug.replaceAll('/', '').split('-').findLast((el: string) => !isNaN(parseInt(el))) || '';

  const lyricsData = await supabase
    .from('lyrics')
    .select('*, songs(id, title, author)')
    .eq('song_id', id)
    .maybeSingle();

  const header = [{
    title: lyricsData.data.songs.title,
    artist: lyricsData.data.songs.author,
  }];

  return {
    header: header || [],
    songId: lyricsData.data.songs.id,
    lyricsId: lyricsData.data.id,
    lyricsFile: lyricsData.data.file
  }
}

export const actions = {
  default: async ({ request }) => {
    const fromForm = await request.formData();

    const id = Number(fromForm.get('id'));
    const title = fromForm.get('title');
    const artist = fromForm.get('artist');
    const file = fromForm.get('file');

    if (!id) return fail(400, { id, idMissing: true });

    const { data, error } = await supabase
      .from('songs')
      .select()
      .eq('id', id);

    console.log('found:', data, error);

    const { data: updateData, error: updateError } = await supabase
      .from('songs')
      .update({ title, author: artist })
      .eq('id', id);

    if (updateError) return fail(500, { error: updateError });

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

      const { error } = await supabase
        .from('lyrics')
        .upsert({
          song_id: id,
          file: fromLyricsBucket.data?.publicUrl,
        });

      if (error) {
        return fail(500, { error });
      }
    }
  }
}