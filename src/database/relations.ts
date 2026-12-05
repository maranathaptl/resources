import { relations } from "drizzle-orm/_relations";
import { songs, lyrics, choreography, references, sheetMusic, resourcesLinks, user, session, account } from './schema';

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

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));