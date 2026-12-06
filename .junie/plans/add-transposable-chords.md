---
sessionId: session-261207-040133-1dad
---

# Requirements

### Overview & Goals
Add editable, transposable chords to existing lyrics without copying or rewriting their OpenLyrics XML files. Keep the XML as the canonical lyric source and store chord data as a separate versioned JSONB overlay in Postgres.

OpenLyrics v0.8 supports inline chord elements, but those encode named pitches. For Nashville-number authoring and transposition, store chord roots as scale degrees and render conventional chord names for the selected key.

### Functional Requirements
- Admins can select an existing lyric, place chords at exact text positions, and save/edit its chord sheet.
- Visitors see chords aligned with lyrics and can transpose the displayed chord names by semitones.
- Chord positions identify a verse and an offset in its plain-text representation; the original XML remains unchanged.
- Per the chosen update policy, XML text changes do not automatically remap or block stored offsets. Admins manually verify alignment after replacing lyrics.

### Out of Scope
- A second chord-augmented copy of each XML file or exporting modified OpenLyrics files.
- A searchable chord catalog or song-browsing workflow on the currently empty `/chords` route; chords are shown with their existing lyric page.

# Technical Design

### Current Implementation
- `src/routes/(app)/lyrics/[slug]/+page.server.ts` loads a lyric record and calls `parseXml`; `LyricChunk.svelte` displays each verse.
- `src/lib/xml-parser.ts` currently flattens verse child nodes into strings, so it does not expose a dependable text-offset model.
- `src/database/schema.ts` defines the `lyrics` table; Drizzle Kit writes migrations under `src/database/migrations` as configured in `drizzle.config.ts`.
- The public `/chords` route and `/admin/chords/add` route are placeholders. Admin routes are gated by `src/hooks.server.ts`; existing form pages use `MPTLFormField` and `MPTLButton`.

### Key Decisions
- **Persistence:** one `chord_sheets` row per lyric record, with a versioned JSONB document and a unique foreign key to `lyrics.id`. This keeps chord data independently editable without duplicating XML.
- **Anchors:** identify a verse by its OpenLyrics name and occurrence, then store a UTF-16 text offset in the parser's plain-text verse projection. Preserve line breaks consistently between authoring and display.
- **Transposition:** store the song's base key and Nashville root degree/accidental, chord quality, and optional bass degree. Convert these to named pitches at render time using the selected semitone shift; keep the visitor's shift transient.
- **Lyric replacement:** leave offsets unchanged and do not add automatic stale detection or rebasing, matching the selected manual-review policy.

### Proposed Changes
Refactor the XML parser to return structured verses with raw identity and plain text while preserving current lyric headers and links. The admin editor will use that same representation to place and edit chord anchors. On the public lyric route, load the JSONB overlay and combine it with parsed verses; render chord labels as structured UI elements rather than concatenating chord input into an HTML string. Keep component styling within the existing Himig setup in `src/styles/main.scss` and reuse existing form/button components.

### Data Models / Contracts
```ts
type ChordSheetDocument = {
  version: 1;
  baseKey: { tonic: string; mode: 'major' | 'minor' };
  annotations: Array<{
    verseName: string;
    verseOccurrence: number;
    textOffset: number;
    root: { degree: 1 | 2 | 3 | 4 | 5 | 6 | 7; accidental: -1 | 0 | 1 };
    quality: string;
    bass?: { degree: 1 | 2 | 3 | 4 | 5 | 6 | 7; accidental: -1 | 0 | 1 };
  }>;
};
```
The persisted document is validated on admin writes. Offsets refer to the exact plain-text projection returned by the parser, not XML byte positions.

### Architecture Diagram
```mermaid
graph LR
  A[Admin chord editor] --> B[Server action]
  B --> C[Postgres JSONB sheet]
  D[OpenLyrics XML] --> E[Structured verse parser]
  C --> F[Overlay mapper]
  E --> F
  F --> G[Lyric chord renderer]
  H[Transpose shift] --> G
```

### File Structure
- Modify `src/database/schema.ts`; add the generated migration under `src/database/migrations/`.
- Extend `src/lib/types.ts` and `src/lib/xml-parser.ts` with the versioned sheet and structured verse/anchor types.
- Implement the editor in `src/routes/(dashboard)/admin/chords/add/+page.server.ts` and `+page.svelte`.
- Connect the overlay in `src/routes/(app)/lyrics/[slug]/+page.server.ts` and `LyricChunk.svelte`.
- Leave `src/routes/(app)/chords/+page.server.ts` and `+page.svelte` out of scope.

### Risks
Because offsets remain unchanged after XML edits, lyric changes can move a chord to the wrong text position; admins must verify affected songs manually. The parser must also apply the same whitespace, line-break, and Unicode offset conventions in both editor and display.

# Testing

### Validation Approach
- Automated test files are not retained; the user will verify parser offsets and Nashville-to-pitch/transposition conversion manually.
- Verify the admin save/load flow round-trips the versioned JSONB document and that unauthenticated users remain redirected by the existing admin gate.
- Verify the lyric page places chords at stored offsets, semitone shifts change displayed chord names without changing stored data, and replacing XML leaves offsets untouched for manual review.
- Run `pnpm check` and `pnpm build`; the current project scripts do not define a test command.

# Delivery Steps

### ✓ Step 1: Add versioned JSONB chord-sheet persistence
The database can store one typed chord sheet per existing lyric record.
- Extend `src/database/schema.ts` with a `chord_sheets` table, a unique foreign key to `lyrics.id`, and a JSONB document column.
- Define the versioned Nashville-degree annotation contract in `src/lib/types.ts`.
- Generate the migration under `src/database/migrations/` using the configured Drizzle workflow.

### ✓ Step 2: Preserve exact lyric positions in the XML parser
Parsed OpenLyrics verses expose stable identities and text offsets that both authoring and display can share.
- Refactor `src/lib/xml-parser.ts` to return each verse's raw name, occurrence, and plain-text content while retaining existing header behavior.
- Preserve consistent line breaks and use UTF-16 offsets so editor, stored anchors, and renderer agree.
- Add focused parser checks for repeated verse names, line breaks, punctuation, and non-ASCII text.

### ✓ Step 3: Implement admin chord authoring and editing
Admins can create and update a lyric's chord sheet against its exact parsed text positions.
- Extend `src/routes/(dashboard)/admin/chords/add/+page.server.ts` to load a lyric, validate submitted annotations, and upsert the versioned document.
- Build the annotation form in `src/routes/(dashboard)/admin/chords/add/+page.svelte`, reusing `MPTLFormField` and `MPTLButton` and the existing Himig styling conventions.
- Keep offsets unchanged when the source XML is replaced; the admin remains responsible for checking alignment.

### ✓ Step 4: Render chord overlays and transpose on lyric pages
Visitors can see inline chord symbols with lyrics and transpose their displayed key without modifying either stored source.
- Load the chord sheet in `src/routes/(app)/lyrics/[slug]/+page.server.ts` and map annotations onto the structured verses.
- Update `LyricChunk.svelte` to render anchored chord labels and a semitone transpose control using structured UI elements.
- Verify Nashville conversion and transposition, run `pnpm check` and `pnpm build`, and confirm lyrics without chord sheets render as before.

### ✓ Step 5: Remove automated feature tests
Automated test files are removed so the user can test the feature manually.
- Remove the three chord/parser test files added for this feature.
- Keep the implementation and build/type-check validation guidance intact.