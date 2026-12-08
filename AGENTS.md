# AGENTS.md

## Design system
- Library: `@matteusan/himig` (own design system, CSS implementation, on npm)
- Setup/config: `src/styles/main.scss` (himig is initialized and configured here)
- Components: `src/components` (himig is used inside components too)

## Rules
- Read `src/styles/main.scss` before any styling work. It is the source of truth for himig config, tokens, and overrides.
- Use himig tokens, mixins, and classes. Do not hardcode colors, spacing, type sizes, radii, or shadows.
- Check `src/components` for an existing component before creating a new one. Match its himig usage.
- Change himig settings only in `src/styles/main.scss`, never inline in components.
- For himig APIs, read `node_modules/@matteusan/himig` (README/source). Do not guess names.
- For component prop types, use interfaces instead of types.