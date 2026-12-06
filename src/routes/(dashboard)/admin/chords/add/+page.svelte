<script lang="ts">
  import MPTLButton from '#components/MPTLButton.svelte';
  import MPTLFormField from '#components/MPTLFormField.svelte';
  import MPTLSelectField from '#components/MPTLSelectField.svelte';
  import { CHORD_QUALITIES, CHORD_TONICS } from '../../../../../lib/chord-sheet.ts';
  import type { ChordDegree, ChordSheetAnnotation, ChordSheetDocument, LyricsResult } from '../../../../../lib/types.ts';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();

  const tonicOptions = CHORD_TONICS;
  const degreeOptions = [1, 2, 3, 4, 5, 6, 7];
  const accidentalOptions = [
    { value: -1, label: 'Flat (−1)' },
    { value: 0, label: 'Natural' },
    { value: 1, label: 'Sharp (+1)' }
  ];
  const qualityOptions = CHORD_QUALITIES;

  const emptyDocument = (): ChordSheetDocument => ({
    version: 1,
    baseKey: { tonic: 'C', mode: 'major' },
    annotations: []
  });

  const copyDocument = (document: ChordSheetDocument | null): ChordSheetDocument => document
    ? {
      version: 1,
      baseKey: { ...document.baseKey },
      annotations: document.annotations.map((annotation) => ({
        ...annotation,
        root: { ...annotation.root },
        ...(annotation.bass ? { bass: { ...annotation.bass } } : {})
      }))
    }
    : emptyDocument();

  let selectedLyricId = $state(String(data.selectedLyricId ?? ''));
  let chordSheet = $state<ChordSheetDocument>(copyDocument(data.chordSheet));
  let selectedOffsets = $state<Record<string, number>>({});
  let errorSummary = $state<HTMLParagraphElement | undefined>();

  $effect(() => {
    selectedLyricId = String(data.selectedLyricId ?? '');
    chordSheet = copyDocument(data.chordSheet);
    selectedOffsets = {};
  });

  $effect(() => {
    if (form?.error) errorSummary?.focus();
  });

  function getVerseKey(verse: LyricsResult): string {
    return `${verse.verseName}\u0000${verse.verseOccurrence}`;
  }

  function recordSelectedOffset(verse: LyricsResult, event: Event): void {
    const textarea = event.currentTarget as HTMLTextAreaElement;
    selectedOffsets[getVerseKey(verse)] = textarea.selectionStart;
  }

  function addChord(verse: LyricsResult): void {
    chordSheet = {
      ...chordSheet,
      annotations: [
        ...chordSheet.annotations,
        {
          verseName: verse.verseName,
          verseOccurrence: verse.verseOccurrence,
          textOffset: selectedOffsets[getVerseKey(verse)] ?? 0,
          root: { degree: 1, accidental: 0 },
          quality: 'major'
        }
      ]
    };
  }

  function updateAnnotation(index: number, patch: Partial<ChordSheetAnnotation>): void {
    chordSheet.annotations[index] = { ...chordSheet.annotations[index], ...patch };
  }

  function updateRoot(index: number, field: 'degree' | 'accidental', value: string): void {
    const annotation = chordSheet.annotations[index];
    const nextValue = Number(value);
    chordSheet.annotations[index] = {
      ...annotation,
      root: {
        ...annotation.root,
        [field]: nextValue
      } as ChordSheetAnnotation['root']
    };
  }

  function updateBass(index: number, field: 'degree' | 'accidental', value: string): void {
    const annotation = chordSheet.annotations[index];
    const nextValue = Number(value);
    chordSheet.annotations[index] = {
      ...annotation,
      bass: {
        ...(annotation.bass ?? { degree: 1, accidental: 0 }),
        [field]: nextValue
      } as ChordSheetAnnotation['root']
    };
  }

  function updateOffset(index: number, value: string): void {
    if (!/^\d+$/.test(value)) return;
    const textOffset = Number(value);
    if (!Number.isSafeInteger(textOffset)) return;
    updateAnnotation(index, { textOffset });
  }

  function removeChord(index: number): void {
    chordSheet.annotations = chordSheet.annotations.filter((_, annotationIndex) => annotationIndex !== index);
  }

  function toggleBass(index: number): void {
    const annotation = chordSheet.annotations[index];
    const { bass, ...withoutBass } = annotation;
    chordSheet.annotations[index] = bass
      ? withoutBass
      : { ...annotation, bass: { degree: 1, accidental: 0 } };
  }

  function updateBaseKeyTonic(value: string): void {
    chordSheet.baseKey = { ...chordSheet.baseKey, tonic: value };
  }

  function updateBaseKeyMode(value: string): void {
    chordSheet.baseKey = { ...chordSheet.baseKey, mode: value as 'major' | 'minor' };
  }

  function degreeLabel(degree: ChordDegree): string {
    return String(degree);
  }
</script>

<svelte:head>
  <title>Chord sheets - Maranatha Resources</title>
  <meta name="description" content="Add or edit transposable chord sheets for existing lyrics." />
</svelte:head>

<section class="mptl-pathbar">
  <nav aria-label="pathbar">
    <ul class="mptl-pathbar__wrapper">
      <li><a href="/admin">Home</a></li>
      <li class="is-active">Chord sheets</li>
    </ul>
  </nav>
</section>

<h1 class="size-lg weight-bold">Chord sheets</h1>

<form method="get" action="/admin/chords/add" aria-labelledby="lyric-picker-heading" class="flex flow-column gap-md p-xl r-lg fill-surface-200">
  <h2 id="lyric-picker-heading" class="size-sm weight-bold">Choose an existing lyric</h2>
  <MPTLSelectField
    label="Choose an existing lyric"
    name="lyricId"
    placeholder="Select a lyric"
    options={data.lyricOptions}
    bind:value={selectedLyricId}
    required
  />
  <div class="flex jc-end">
    <MPTLButton nativeType="submit" type="filled">Load lyric</MPTLButton>
  </div>
</form>

{#if data.selectedLyric}
  <section class="mt-xl flex flow-column gap-lg" aria-labelledby="selected-lyric-title">
    <div>
      <h2 id="selected-lyric-title" class="size-md weight-bold">{data.selectedLyric.title ?? 'Untitled'}</h2>
      <p>{data.selectedLyric.author ?? 'Unknown artist'}</p>
    </div>

    {#if data.saved}
      <p class="p-md r-sm fill-surface-200" role="status">Chord sheet saved.</p>
    {/if}
    {#if form?.error}
      <p bind:this={errorSummary} class="p-md r-sm fill-surface-300 ink-error-400" role="alert" tabindex="-1">{form.error}</p>
    {/if}

    <section class="flex flow-column gap-md p-xl r-lg fill-surface-200" aria-labelledby="lyric-text-title">
      <h3 id="lyric-text-title" class="size-sm weight-bold">Place chord anchors</h3>
      <p>Select text or place the cursor in a verse, then add a chord at that UTF-16 text offset.</p>
      {#each data.verses as verse, verseIndex}
        <article class="flex flow-column gap-sm p-lg r-md fill-surface-100">
          <h4 class="weight-bold">{verse.header || verse.verseName} {verse.verseOccurrence + 1}</h4>
          <label for="verse-text-{verseIndex}" class="small">Verse text</label>
          <textarea
            id="verse-text-{verseIndex}"
            class="w-full p-md r-sm fill-surface-100"
            rows="4"
            readonly
            value={verse.plainText}
            onselect={(event) => recordSelectedOffset(verse, event)}
            onpointerup={(event) => recordSelectedOffset(verse, event)}
            onkeyup={(event) => recordSelectedOffset(verse, event)}
            aria-describedby="verse-help-{verseIndex}"
          ></textarea>
          <p id="verse-help-{verseIndex}" class="small">Current insertion offset: {selectedOffsets[getVerseKey(verse)] ?? 0}</p>
          <div class="flex jc-end">
            <MPTLButton nativeType="button" type="outlined" onclick={() => addChord(verse)}>
              Add chord at selected position
            </MPTLButton>
          </div>
        </article>
      {/each}
    </section>

    <form method="post" action="?/default" aria-labelledby="chord-sheet-heading" class="flex flow-column gap-lg p-xl r-lg fill-surface-200">
      <input type="hidden" name="lyricsId" value={data.selectedLyricId} />
      <input type="hidden" name="document" value={JSON.stringify(chordSheet)} />
      <h3 id="chord-sheet-heading" class="size-sm weight-bold">Edit chord sheet</h3>

      <fieldset class="flex flow-column gap-md">
        <legend class="weight-bold">Song key</legend>
        <div class="grid cols-2 gap-md">
          <div class="ms-select-field">
            <label for="base-key-tonic" class="ms-select-field__label">Tonic</label>
            <select
              id="base-key-tonic"
              name="baseKeyTonic"
              class="ms-select-field__input"
              value={chordSheet.baseKey.tonic}
              onchange={(event) => updateBaseKeyTonic(event.currentTarget.value)}
            >
              {#each tonicOptions as tonic}
                <option value={tonic}>{tonic}</option>
              {/each}
            </select>
          </div>
          <div class="ms-select-field">
            <label for="base-key-mode" class="ms-select-field__label">Mode</label>
            <select
              id="base-key-mode"
              name="baseKeyMode"
              class="ms-select-field__input"
              value={chordSheet.baseKey.mode}
              onchange={(event) => updateBaseKeyMode(event.currentTarget.value)}
            >
              <option value="major">Major</option>
              <option value="minor">Minor</option>
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset class="flex flow-column gap-md">
        <legend class="weight-bold">Chord annotations</legend>
        {#if chordSheet.annotations.length === 0}
          <p>No chords added yet. Place a chord at a verse position above.</p>
        {/if}
        {#each chordSheet.annotations as annotation, index (index)}
          <fieldset class="flex flow-column gap-md p-lg r-md fill-surface-100">
            <legend class="weight-bold">
              {annotation.verseName} {annotation.verseOccurrence + 1} — offset {annotation.textOffset}
            </legend>
            <div class="grid cols-2 gap-md @medium:cols-4">
              <div class="ms-select-field">
                <label for="root-degree-{index}" class="ms-select-field__label">Root degree</label>
                <select
                  id="root-degree-{index}"
                  name="root-degree-{index}"
                  class="ms-select-field__input"
                  value={degreeLabel(annotation.root.degree)}
                  onchange={(event) => updateRoot(index, 'degree', event.currentTarget.value)}
                >
                  {#each degreeOptions as degree}
                    <option value={degree}>{degree}</option>
                  {/each}
                </select>
              </div>
              <div class="ms-select-field">
                <label for="root-accidental-{index}" class="ms-select-field__label">Root accidental</label>
                <select
                  id="root-accidental-{index}"
                  name="root-accidental-{index}"
                  class="ms-select-field__input"
                  value={String(annotation.root.accidental)}
                  onchange={(event) => updateRoot(index, 'accidental', event.currentTarget.value)}
                >
                  {#each accidentalOptions as option}
                    <option value={option.value}>{option.label}</option>
                  {/each}
                </select>
              </div>
              <div class="ms-select-field">
                <label for="quality-{index}" class="ms-select-field__label">Quality</label>
                <select
                  id="quality-{index}"
                  name="quality-{index}"
                  class="ms-select-field__input"
                  value={annotation.quality}
                  onchange={(event) => updateAnnotation(index, { quality: event.currentTarget.value })}
                >
                  {#each qualityOptions as option}
                    <option value={option.value}>{option.label}</option>
                  {/each}
                </select>
              </div>
              <MPTLFormField
                label="Text offset"
                type="number"
                name="offset-{index}"
                value={annotation.textOffset}
                min="0"
                step="1"
                oninput={(event: Event) => updateOffset(index, (event.currentTarget as HTMLInputElement).value)}
              />
            </div>

            {#if annotation.bass}
              <div class="grid cols-2 gap-md @medium:cols-4">
                <div class="ms-select-field">
                  <label for="bass-degree-{index}" class="ms-select-field__label">Bass degree</label>
                  <select
                    id="bass-degree-{index}"
                    name="bass-degree-{index}"
                    class="ms-select-field__input"
                    value={degreeLabel(annotation.bass.degree)}
                    onchange={(event) => updateBass(index, 'degree', event.currentTarget.value)}
                  >
                    {#each degreeOptions as degree}
                      <option value={degree}>{degree}</option>
                    {/each}
                  </select>
                </div>
                <div class="ms-select-field">
                  <label for="bass-accidental-{index}" class="ms-select-field__label">Bass accidental</label>
                  <select
                    id="bass-accidental-{index}"
                    name="bass-accidental-{index}"
                    class="ms-select-field__input"
                    value={String(annotation.bass.accidental)}
                    onchange={(event) => updateBass(index, 'accidental', event.currentTarget.value)}
                  >
                    {#each accidentalOptions as option}
                      <option value={option.value}>{option.label}</option>
                    {/each}
                  </select>
                </div>
              </div>
            {/if}

            <div class="flex flow-row wrap-wrap gap-sm jc-space-between">
              <MPTLButton nativeType="button" type="outlined" onclick={() => toggleBass(index)}>
                {annotation.bass ? 'Remove bass note' : 'Add bass note'}
              </MPTLButton>
              <MPTLButton nativeType="button" type="error outlined" onclick={() => removeChord(index)}>
                Remove chord
              </MPTLButton>
            </div>
          </fieldset>
        {/each}
      </fieldset>

      <div class="flex jc-end">
        <MPTLButton nativeType="submit" type="filled">Save chord sheet</MPTLButton>
      </div>
    </form>
  </section>
{/if}