<script lang="ts">
  import SheetMusic from '$media/sheet-music.png';
  import Chords from '$media/chords.png';
  import Lyrics from '$media/lyrics.png';
  import Recordings from '$media/recording.png';
  import Choreography from '$media/choreography.png';
  import Guidelines from '$media/guidelines.png';

  // Low res media
  import SheetMusicLowRes from '$media/sheet-music.png.webp';
  import ChordsLowRes from '$media/chords.png.webp';
  import LyricsLowRes from '$media/lyrics.png.webp';
  import RecordingsLowRes from '$media/recording.png.webp';
  import ChoreographyLowRes from '$media/choreography.png.webp';
  import GuidelinesLowRes from '$media/guidelines.png.webp';

  import MPTLTile from '$components/MPTLTile.svelte';
</script>

<svelte:head>
  <title>Maranatha Resources</title>
  <meta name="description" content="Maranatha Resources"/>
</svelte:head>

<section class="grid-container">
  <MPTLTile
    title="Chords"
    media={Chords}
    lowResMedia={ChordsLowRes}
    mediaAlt="Chords hero"
    isLocked
  />
  <MPTLTile
    title="Lyrics"
    media={Lyrics}
    lowResMedia={LyricsLowRes}
    mediaAlt="Lyrics hero"
    link="/lyrics"
  />
  <MPTLTile
    title="Recordings"
    media={Recordings}
    lowResMedia={RecordingsLowRes}
    mediaAlt="Recordings hero"
    isLocked
  />
  <MPTLTile
    title="Sheet Music"
    media={SheetMusic}
    lowResMedia={SheetMusicLowRes}
    mediaAlt="Sheet Music hero"
    link="/sheet-music"
  />
  <MPTLTile
    title="Choreography"
    media={Choreography}
    lowResMedia={ChoreographyLowRes}
    mediaAlt="Choreography hero"
    isLocked
  />
  <MPTLTile
    title="Guidelines"
    media={Guidelines}
    lowResMedia={GuidelinesLowRes}
    mediaAlt="Guidelines hero"
    link="/guidelines"
  />
</section>