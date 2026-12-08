---
sessionId: session-261207-040133-1dad
---

# Requirements

### Overview & Goals
Remove the chord features added to this project so the user can rebuild them later. Preserve existing non-chord lyric functionality and unrelated working-tree changes. Do not perform destructive database operations.

### Functional Requirements
- Remove chord-specific admin and visitor behavior, helpers, types, and feature-only UI while keeping the route files and paths as placeholders for a future rebuild.
- Preserve the original lyrics upload, parsing, display, and editing behavior; remove only parser/model changes that exist solely to support chords.
- Preserve the already-applied chord-sheet table, migration history, and any stored data as inert legacy storage; never drop a database object or data.
- Keep unrelated changes already present in the working tree.

### Out of Scope
- Rebuilding or redesigning the chord feature.
- Destructive database changes or removal of user data.

# Technical Design

### Removal Targets
- Chord-specific behavior in admin route files under `src/routes/(dashboard)/admin/chords`.
- Chord rendering/transposition additions on lyric pages.
- Chord-only library modules and types.
- Keep the existing chord-sheet database schema/migration as inert historical storage; keep pre-existing `chords_id` reference fields and the placeholder `/chords` route.
- Chord-specific references or styling, but only where not used by other app features.

### File Structure
- Inspect every changed file and preserve unrelated edits rather than restoring whole files blindly.
- Keep route files and paths, stripping their chord behavior into lightweight placeholders; remove chord-only library modules and revert only chord-specific hunks in shared files.
- Preserve the database schema/migration history and data; do not make migration or database changes.

### Risks
The working tree contains earlier implementation edits that may mix chord and unrelated lyric changes. Shared XML parsing and lyric rendering must retain their pre-chord behavior, and migration history or live data must not be damaged.

# Testing

### Validation Approach
- Confirm chord-specific routes/modules/schema references are removed and ordinary lyric routes still compile.
- Run `pnpm check`, `pnpm build`, and `git diff --check`; compare any diagnostics with the known project-wide failures.
- Do not run database migrations or delete database objects/data.

# Delivery Steps

### ✓ Step 1: Inventory chord changes and protect unrelated work
Identify chord-only files and chord-specific hunks in shared files, distinguishing them from unrelated working-tree modifications.
- Inspect current status/diffs and search for chord feature references.
- Determine which parser, lyric page, component, schema, and migration changes are exclusively chord-related.

### ✓ Step 2: Remove chord feature code
Keep the chord route files and paths as rebuild placeholders while removing active chord behavior and helper code.
- Remove chord-only `src/lib` modules and contracts, lyric-page overlay behavior, and the admin dashboard link.
- Preserve the existing migration history and data, and do not delete the retained route files or alter database objects.

### ✓ Step 3: Validate the chord-free application
Confirm remaining lyric flows build and the diff contains no accidental unrelated removals.
- Run project checks/build and inspect chord-reference searches plus `git diff --check`.