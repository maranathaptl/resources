import { pgTable, bigint, varchar, json, timestamp, pgPolicy, text, foreignKey, integer } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const sheetMusic = pgTable('sheet_music', {
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  id: bigint({ mode: 'number' }).primaryKey().generatedByDefaultAsIdentity({
    name: 'sheet_music_id_seq',
    startWith: 1,
    increment: 1,
    minValue: 1,
    maxValue: 9223372036854775807,
    cache: 1
  }),
  piece: varchar(),
  files: json(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  slug: varchar(),
});

export const choreography = pgTable('choreography', {
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  id: bigint({ mode: 'number' }).primaryKey().generatedByDefaultAsIdentity({
    name: 'choreography_id_seq',
    startWith: 1,
    increment: 1,
    minValue: 1,
    maxValue: 9223372036854775807,
    cache: 1
  }),
  song: varchar().notNull(),
  embedOrLink: text('embed_or_link'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  pgPolicy('Enable read access for all users', { as: 'permissive', for: 'select', to: ['public'], using: sql`true` }),
]);

export const songs = pgTable('songs', {
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  id: bigint({ mode: 'number' }).primaryKey().generatedByDefaultAsIdentity({
    name: 'song_id_seq',
    startWith: 1,
    increment: 1,
    minValue: 1,
    maxValue: 9223372036854775807,
    cache: 1
  }),
  title: varchar(),
  author: varchar(),
  category: varchar(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  pgPolicy('Enable delete for all users', { as: 'permissive', for: 'delete', to: ['public'], using: sql`true` }),
  pgPolicy('Enable insert for authenticated users only', { as: 'permissive', for: 'insert', to: ['public'] }),
  pgPolicy('Enable read access to all users', { as: 'permissive', for: 'select', to: ['public'] }),
  pgPolicy('Enable update for authenticated users only', { as: 'permissive', for: 'update', to: ['public'] }),
]);

export const lyrics = pgTable('lyrics', {
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  id: bigint({ mode: 'number' }).primaryKey().generatedByDefaultAsIdentity({
    name: 'lyrics_id_seq',
    startWith: 1,
    increment: 1,
    minValue: 1,
    maxValue: 9223372036854775807,
    cache: 1
  }),
  file: text().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  songId: integer('song_id'),
}, (table) => [
  foreignKey({
    columns: [table.songId],
    foreignColumns: [songs.id],
    name: 'lyrics_song_id_fkey'
  }).onDelete('cascade'),
  pgPolicy('Enable delete access for all users', { as: 'permissive', for: 'delete', to: ['public'], using: sql`true` }),
  pgPolicy('Enable insert for authenticated users only', { as: 'permissive', for: 'insert', to: ['public'] }),
  pgPolicy('Enable read access for all users', { as: 'permissive', for: 'select', to: ['public'] }),
  pgPolicy('Enable update access for all users', { as: 'permissive', for: 'update', to: ['public'] }),
]);

export const references = pgTable('references', {
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  id: bigint({ mode: 'number' }).primaryKey().generatedByDefaultAsIdentity({
    name: 'references_id_seq',
    startWith: 1,
    increment: 1,
    minValue: 1,
    maxValue: 9223372036854775807,
    cache: 1
  }),
  title: varchar().notNull(),
  type: varchar().notNull(),
  url: text().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  lyricsId: bigint('lyrics_id', { mode: 'number' }),
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  choreographyId: bigint('choreography_id', { mode: 'number' }),
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  sheetMusicId: bigint('sheet_music_id', { mode: 'number' }),
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  chordsId: bigint('chords_id', { mode: 'number' }),
}, (table) => [
  foreignKey({
    columns: [table.choreographyId],
    foreignColumns: [choreography.id],
    name: 'references_choreography_id_fkey'
  }),
  foreignKey({
    columns: [table.lyricsId],
    foreignColumns: [lyrics.id],
    name: 'references_lyrics_id_fkey'
  }),
  foreignKey({
    columns: [table.sheetMusicId],
    foreignColumns: [sheetMusic.id],
    name: 'references_sheet_music_id_fkey'
  }),
]);

export const resourcesLinks = pgTable('resources_links', {
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  id: bigint({ mode: 'number' }).primaryKey().generatedByDefaultAsIdentity({
    name: 'resources_links_id_seq',
    startWith: 1,
    increment: 1,
    minValue: 1,
    maxValue: 9223372036854775807,
    cache: 1
  }),
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  lyricsId: bigint('lyrics_id', { mode: 'number' }),
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  chordsId: bigint('chords_id', { mode: 'number' }),
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  sheetMusicId: bigint('sheet_music_id', { mode: 'number' }),
  // You can use { mode: "bigint" } if numbers are exceeding js number limitations
  choreographyId: bigint('choreography_id', { mode: 'number' }),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  foreignKey({
    columns: [table.choreographyId],
    foreignColumns: [choreography.id],
    name: 'resources_links_choreography_id_fkey'
  }),
  foreignKey({
    columns: [table.lyricsId],
    foreignColumns: [lyrics.id],
    name: 'resources_links_lyrics_id_fkey'
  }),
  foreignKey({
    columns: [table.sheetMusicId],
    foreignColumns: [sheetMusic.id],
    name: 'resources_links_sheet_music_id_fkey'
  }),
]);
