<script lang="ts">
  import Lyrics from '#media/lyrics.png.webp';
  import { page } from '$app/state';
  import LyricChunk from './LyricChunk.svelte';
  import MPTLReferences from '#components/MPTLReferences.svelte';
  import MPTLButton from '#components/MPTLButton.svelte';

  let { data } = $props();
  let semitoneShift = $state(0);

  function parseTitle(title: string|null): string {
    return title?.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase()) || 'Title';
  }

  let id = $derived(page.url.hash.slice(1));

  function shiftBy(semitones: number): void {
    semitoneShift = Math.max(-11, Math.min(11, semitoneShift + semitones));
  }
</script>

<svelte:head>
  <title>{ parseTitle(data.header[0].title) } Lyrics - Maranatha Resources</title>
  <meta name="description" content="{ parseTitle(data.header[0].title) } Lyrics - Maranatha Resources"/>
  <meta property="og:image" content={Lyrics} />
  <meta name="twitter:image" content={Lyrics} />
</svelte:head>

<section class="mptl-pathbar">
  <nav aria-label="pathbar">
    <ul class="mptl-pathbar__wrapper">
      <li><a href="/">Home</a></li>
      <li><a href="/lyrics">Lyrics</a></li>
      <li class="is-active">{ parseTitle(data.header[0].title) }</li>
    </ul>
  </nav>
</section>

<section class="grid cols-1 gap-xl @medium:cols-2">
  <section class="mptl-lyrics-section mt-xl">
    <div style="margin: 0 auto;">
      <div class="mb-lg">
        <h2 class="size-lg weight-bold">{ parseTitle(data.header[0].title) }</h2>
        <p class="body">{ data.header[0].artist }</p>
      </div>
      {#if data.chordSheet}
        <section class="mb-lg flex flow-column gap-sm" aria-labelledby="transpose-heading">
          <h3 id="transpose-heading" class="size-sm weight-bold">Transpose chords</h3>
          <div class="flex flow-row wrap-wrap gap-sm ai-center" role="group" aria-label="Transpose displayed chords">
            <MPTLButton nativeType="button" type="outlined" isDisabled={semitoneShift <= -11} onclick={() => shiftBy(-1)}>
              Down one semitone
            </MPTLButton>
            <MPTLButton nativeType="button" type="outlined" isDisabled={semitoneShift >= 11} onclick={() => shiftBy(1)}>
              Up one semitone
            </MPTLButton>
            <MPTLButton nativeType="button" type="outlined" isDisabled={semitoneShift === 0} onclick={() => (semitoneShift = 0)}>
              Reset
            </MPTLButton>
          </div>
          <p aria-live="polite">
            {semitoneShift === 0
              ? 'Original key'
              : `${semitoneShift > 0 ? '+' : ''}${semitoneShift} semitones from the original key`}
          </p>
        </section>
      {/if}
      {#each data.lyrics as lyric}
        <LyricChunk
          id={id}
          lyric={lyric}
          baseKey={data.chordSheet?.baseKey ?? null}
          transposeSemitones={semitoneShift}
        />
      {/each}
    </div>
  </section>
  <MPTLReferences
    references={data.references}
    linkedReferences={data.linkedReferences}
    hasFile
    file={data.lyricsFile}
  />
</section>