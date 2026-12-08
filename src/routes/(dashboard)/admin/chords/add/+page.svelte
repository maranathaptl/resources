<script lang="ts">
import MPTLButton from '#components/MPTLButton.svelte';
import MPTLComboField from '#components/MPTLComboField.svelte';
import type { MPTLComboFieldOption } from '#lib/types.ts';
import EditableLyricChunk from './EditableLyricChunk.svelte';

let {
  data,
  form
} = $props();

let query = $state('');
let selectedSong = $state<{ songId: number; lyricsId: number } | null>(null);
let selectionError = $state(false);
let songOptions = $derived.by(() => {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return [];

  const seenSongIds = new Set<number>();
  return data.songs
    .filter((song) => {
      if (seenSongIds.has(song.songId)) return false;
      seenSongIds.add(song.songId);
      return [song.title, song.author].some((field) => field?.toLowerCase().includes(normalizedQuery));
    })
    .slice(0, 5)
    .map((song) => ({
      label: `${song.title ?? 'Untitled'}${song.author ? ` — ${song.author}` : ''}`,
      value: String(song.songId),
    }));
});

function handleQuery() {
  selectedSong = null;
  selectionError = false;
}

function handleSubmit(event: SubmitEvent) {
  if (selectedSong) return;

  event.preventDefault();
  selectionError = true;
}

function handleSongSelect(option: MPTLComboFieldOption) {
  const song = data.songs.find((song) => String(song.songId) === option.value);
  if (!song) return;

  selectedSong = { songId: song.songId, lyricsId: song.lyricsId };
  selectionError = false;
}
</script>

<svelte:head>
  <title>Add chords - Maranatha Resources</title>
  <meta name="description" content="Add chords - Maranatha Resources" />
</svelte:head>

<section class="mptl-pathbar">
  <nav aria-label="pathbar">
    <ul class="mptl-pathbar__wrapper">
      <li><a href="/admin">Home</a></li>
      <li><a href="/admin/chords">Manage chords</a></li>
      <li class="is-active">Add chords</li>
    </ul>
  </nav>
</section>

<h1 class="size-lg weight-bold">Add Chords</h1>

<form method="post" enctype="multipart/form-data" class="flex flow-column gap-md p-xl r-lg fill-surface-200" onsubmit={handleSubmit}>
  <MPTLComboField
    required
    label="Search song library"
    helper={selectionError ? 'Select a song with associated lyrics before continuing.' : 'You can only add chords to songs that have associated lyrics.'}
    name="query"
    error={selectionError}
    bind:value={query}
    options={songOptions}
    onquery={handleQuery}
    onoptionselect={handleSongSelect}
  />
  <input type="hidden" name="songId" value={selectedSong?.songId ?? ''} />
  <input type="hidden" name="lyricsId" value={selectedSong?.lyricsId ?? ''} />
  <span class="w-full flex jc-end">
    <MPTLButton nativeType="submit" type="filled">Use lyrics</MPTLButton>
  </span>
</form>

<EditableLyricChunk
  id="1"
  lyric={{
    header: 'v1',
    content: `<lines xmlns="http://openlyrics.info/namespace/2009/song"><tag name="sb"><tag name="o">I.</tag></tag><br>WHO BREAKS THE POWER<br>OF SIN AND DARKNESS?<br>WHOSE LOVE IS MIGHTY<br>AND SO MUCH STRONGER</lines>`
  }}
/>