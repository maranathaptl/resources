import { db } from '#lib/drizzle.ts';
import { songs, lyrics } from '#db/schema.ts'; // adjust to your actual schema path
import { and, or, ilike, eq, exists, desc, sql } from 'drizzle-orm';

export const prerender = false;

export async function load({ url }) {
  const requestedPage = Number(url.searchParams.get('p'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const offset = (page - 1) * 27;

  const urlQuery = url.searchParams.get('q') || '';
  const separator = '@';
  const separatorIndex = urlQuery.indexOf(separator);

  const title = separatorIndex !== -1 ? urlQuery.substring(0, separatorIndex - 1).trim() : urlQuery.trim();
  const artist = separatorIndex !== -1 ? urlQuery.substring(separatorIndex + 2).trim() : urlQuery.trim();

  // songs that have at least one matching lyrics row (equivalent to lyrics!inner)
  const hasLyrics = exists(
    db.select({ id: lyrics.id }).from(lyrics).where(eq(lyrics.songId, songs.id))
  );

  const searchCondition = !urlQuery
    ? undefined
    : separatorIndex !== -1
      ? and(ilike(songs.title, `%${title}%`), ilike(songs.author, `%${artist}%`))
      : or(ilike(songs.title, `%${urlQuery}%`), ilike(songs.author, `%${urlQuery}%`));

  const whereClause = searchCondition ? and(hasLyrics, searchCondition) : hasLyrics;

  const data = await db
    .select()
    .from(songs)
    .where(whereClause)
    .orderBy(desc(songs.id))
    .limit(27)
    .offset(offset);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(songs)
    .where(whereClause);

  return {
    songs: data ?? [],
    count: count ?? 0,
  };
}