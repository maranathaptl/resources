import { supabase } from '#lib/supabase.ts';
import type { PostgrestFilterBuilder } from '@supabase/supabase-js';

export const prerender = false;

export async function load({ url }) {
  const page = url.searchParams.get('p') ?? 1;
  const offset = (Number(page) - 1) * 27 || 0;

  const urlQuery = url.searchParams.get('q') || '';
  const separator = '@';
  const separatorIndex = urlQuery.indexOf(separator);

  const title = separatorIndex !== -1 ? urlQuery.substring(0, separatorIndex - 1).trim() : urlQuery.trim();
  const artist = separatorIndex !== -1 ? urlQuery.substring(separatorIndex + 2).trim() : urlQuery.trim();

  const buildQuery = (base: PostgrestFilterBuilder<any, any, any, any[], "songs", unknown, "GET">) => {
    if (!urlQuery) return base;

    if (separatorIndex !== -1) {
      return base
        .ilike('title', `%${title}%`)
        .ilike('author', `%${artist}%`);
    } else {
      return base.or(`title.ilike.%${urlQuery}%,author.ilike.%${urlQuery}%`);
    }
  };

  const base = supabase.from('songs').select('*, lyrics!inner(id)');
  const countBase = supabase.from('songs').select('*, lyrics!inner(id)', { count: 'exact', head: true });

  const { data } = await buildQuery(base)
    .order('id', { ascending: false })
    .range(offset, offset + 26);

  const { count } = await buildQuery(countBase);

  return {
    files: data ?? [],
    count: count ?? 0,
  };
}