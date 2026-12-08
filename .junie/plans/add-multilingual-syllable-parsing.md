---
sessionId: session-261208-202400-9vsr
---

# Requirements

### Overview & Goals
Add on-demand syllable suggestions to the admin chord workflow so chord placement can align with sung syllables. Initial language support is English and Filipino, selected explicitly by the admin.

### Functional Requirements
- Parse selected lyrics in the browser only after the admin requests syllabification.
- Present the proposed word splits for review and correction before saving; do not silently treat suggestions as authoritative.
- Preserve verse order and the original lyric content while exposing individual syllables as usable alignment units.
- Save the reviewed, language-tagged result with the chord sheet so it can be reopened and edited.

### Scope
- In scope: the chord-add workflow, English and Filipino parser strategies, language selection, editable preview, and persistence through the existing chord-sheet record.
- Out of scope: automatic language detection, modifying imported XML or public lyric rendering, third-party parsing services, and a complete public chord display/player.

# Technical Design

### Current Implementation
- `src/lib/xml-parser.ts` parses XML into `LyricsResult` verse content; the public `src/routes/(app)/lyrics/[slug]/LyricChunk.svelte` renders that content as HTML.
- `src/routes/(dashboard)/admin/chords/add/+page.svelte` currently selects a song/lyrics pair, and its `+page.server.ts` loads songs with lyrics. The admin chords list is a placeholder, and there is no existing chord-sheet document reader or writer.
- `src/database/schema.ts` defines `chordSheets.document` as JSONB with a unique `lyricsId`; no schema migration is needed for a versioned document.
- The UI uses Himig configured in `src/styles/main.scss`; `MPTLSelectField.svelte` and `MPTLButton.svelte` are available for the language and generate controls. No project test runner or test script was found.

### Key Decisions
- Keep syllabification in pure, browser-safe modules under `src/lib/syllabification/`, with separate English and Filipino strategies behind a language dispatcher. This honors the chosen client-side architecture and avoids a runtime service dependency.
- Make language choice and generation explicit actions in the admin workflow. Treat results as best-effort suggestions, with admin corrections required before persistence.
- Store the reviewed result in the existing `chordSheets.document` JSONB column using a versioned contract; keep the imported lyrics and public rendering unchanged.

### Data Models / Contracts
Add TypeScript interfaces in `src/lib/types.ts` for the persisted document and its verse/word units. The document records `version`, `language` (`en` or `fil`), verse headers and original content, plus each word's original text and syllable segments. This keeps the source available for comparison and provides stable syllable units for later chord alignment.

### Proposed Changes
- Extend the chord-add page flow to provide the selected lyric verses, an explicit English/Filipino selector, a manual generate action, and an editable syllable preview. Use existing Himig-backed components and project utility classes rather than adding styling tokens.
- Add server-side save/load handling in the chord-add route: validate the lyrics ID and language, then insert or update the reviewed versioned document for that lyrics record.
- Keep parsing isolated from Svelte components so language strategies and punctuation/spacing behavior can be tested independently.

### Architecture Diagram
```mermaid
graph LR
  Editor --> Syllabifier
  Syllabifier --> EnglishRules
  Syllabifier --> FilipinoRules
  Syllabifier --> Suggestions
  Suggestions --> Editor
  Editor --> SaveAction
  SaveAction --> ChordSheetJSON
```

### File Structure
- Add `src/lib/syllabification/index.ts` and language-specific English/Filipino modules.
- Add parser tests under `src/lib/syllabification/` and a test script in `package.json` using the already-installed `tsx` with Node's test runner.
- Extend `src/lib/types.ts` with interfaces for the versioned chord-sheet document.
- Update `src/routes/(dashboard)/admin/chords/add/+page.svelte` and `+page.server.ts` for language selection, preview/editing, and save/load behavior.

### Risks
English spelling has many exceptions and syllable boundaries can depend on pronunciation. Keep the parser modular, test representative language-specific patterns, preserve source text, and allow admins to correct every generated split before saving.

# Testing

### Validation Approach
- Unit-test the pure English and Filipino strategies, dispatcher behavior, and document transformations using Node's built-in test runner through the existing `tsx` dependency.
- Run `pnpm test`, `pnpm check`, and `pnpm build`; distinguish any existing project-wide `svelte-check` diagnostics from new diagnostics in the chord route.

### Key Scenarios
- Verify English and Filipino inputs produce editable syllable suggestions after the admin manually requests parsing.
- Verify selecting a different language and regenerating updates the preview, while edits remain intact until the next explicit generation.
- Verify saving and reopening a chord sheet restores the selected language, original verse content, and corrected syllable splits.

### Edge Cases
- Cover one-syllable words, punctuation, apostrophes, accented characters, repeated whitespace, empty verses, and mixed case.
- Ensure an invalid language or lyrics ID is rejected and does not create or overwrite a chord sheet.

# Delivery Steps

###   Step 1: Implement browser-safe English and Filipino syllabification
The chord workflow can request language-specific syllable suggestions from a pure, testable browser module.
- Add a language dispatcher and isolated English and Filipino strategies under `src/lib/syllabification/`.
- Preserve original words and punctuation while returning syllable segments; keep ambiguous cases editable rather than implying certainty.
- Add focused unit tests and a `pnpm test` script using `tsx` and Node's built-in test runner.

###   Step 2: Add manual syllable generation and review to the chord editor
The chord-add page lets an admin select a language, generate suggestions on demand, and correct the resulting syllable units.
- Extend `src/routes/(dashboard)/admin/chords/add/+page.svelte` with an English/Filipino selector, generate action, and editable verse preview.
- Reuse `MPTLSelectField`, `MPTLButton`, and existing Himig utility styling.
- Preserve the original lyrics and verse order while keeping generated suggestions separate from the source text.

###   Step 3: Persist reviewed syllable documents with chord sheets
A reviewed syllable document is stored and restored through the existing chord-sheet record.
- Define versioned document and syllable-unit interfaces in `src/lib/types.ts`.
- Extend `src/routes/(dashboard)/admin/chords/add/+page.server.ts` to load the selected lyric content and validate then insert or update `chordSheets.document` by `lyricsId`.
- Verify save/reopen behavior and invalid lyric/language submissions, then run `pnpm check` and `pnpm build`.