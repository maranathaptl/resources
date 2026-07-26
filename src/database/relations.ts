import { relations } from 'drizzle-orm/relations';
import { songs, lyrics, choreography, references, sheetMusic, resourcesLinks } from './schema';

export const lyricsRelations = relations(lyrics, ({ one, many }) => ({
  song: one(songs, {
    fields: [lyrics.songId],
    references: [songs.id]
  }),
  references: many(references),
  resourcesLinks: many(resourcesLinks),
}));

export const songsRelations = relations(songs, ({ many }) => ({
  lyrics: many(lyrics),
}));

export const referencesRelations = relations(references, ({ one }) => ({
  choreography: one(choreography, {
    fields: [references.choreographyId],
    references: [choreography.id]
  }),
  lyric: one(lyrics, {
    fields: [references.lyricsId],
    references: [lyrics.id]
  }),
  sheetMusic: one(sheetMusic, {
    fields: [references.sheetMusicId],
    references: [sheetMusic.id]
  }),
}));

export const choreographyRelations = relations(choreography, ({ many }) => ({
  references: many(references),
  resourcesLinks: many(resourcesLinks),
}));

export const sheetMusicRelations = relations(sheetMusic, ({ many }) => ({
  references: many(references),
  resourcesLinks: many(resourcesLinks),
}));

export const resourcesLinksRelations = relations(resourcesLinks, ({ one }) => ({
  choreography: one(choreography, {
    fields: [resourcesLinks.choreographyId],
    references: [choreography.id]
  }),
  lyric: one(lyrics, {
    fields: [resourcesLinks.lyricsId],
    references: [lyrics.id]
  }),
  sheetMusic: one(sheetMusic, {
    fields: [resourcesLinks.sheetMusicId],
    references: [sheetMusic.id]
  }),
}));