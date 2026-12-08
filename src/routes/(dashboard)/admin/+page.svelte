<script>
  import MPTLTile from '#components/MPTLTile.svelte';
  import Lyrics from '#media/lyrics.png';
  import LyricsLowRes from '#media/lyrics.png.webp';
  import Guidelines from '#media/guidelines.png.webp';
  import Recordings from "#media/recording.png";
  import RecordingsLowRes from "#media/recording.png.webp";
  import Chords from "#media/chords.png";
  import ChordsLowRes from "#media/chords.png.webp";
</script>

<svelte:head>
  <title>Admin - Maranatha Resources</title>
  <meta name="description" content="Admin - Maranatha Resources"/>
  <meta property="og:image" content={Guidelines} />
  <meta name="twitter:image" content={Guidelines} />
</svelte:head>

<h1 class="size-lg weight-bold">Admin Dashboard</h1>
<p class="body">You can do anything to modify the content that goes on the main resources page.</p>

<section class="grid-container">
  <MPTLTile
    title="Manage Lyrics"
    media={Lyrics}
    lowResMedia={LyricsLowRes}
    mediaAlt="Lyrics hero"
    link="/admin/lyrics"
  />
  <MPTLTile
    title="Manage Chords"
    media={Chords}
    lowResMedia={ChordsLowRes}
    mediaAlt="Recordings hero"
    link="/admin/chords"
  />
  <MPTLTile
    title="Manage Recordings"
    media={Recordings}
    lowResMedia={RecordingsLowRes}
    mediaAlt="Recordings hero"
    link="/admin/recordings"
  />
</section>