<script lang="ts">
  import SheetMusic from '#media/sheet-music.png.webp';

  let {data} = $props();
 </script>

<svelte:head>
  <title>Sheet Music - Maranatha Resources</title>
  <meta name="description" content="Sheet Music - Maranatha Resources"/>
  <meta property="og:image" content={SheetMusic} />
  <meta name="twitter:image" content={SheetMusic} />
</svelte:head>

<section class="mptl-pathbar">
  <nav aria-label="pathbar">
    <ul class="mptl-pathbar__wrapper">
      <li><a href="/">Home</a></li>
      <li class="is-active">Sheet Music</li>
    </ul>
  </nav>
</section>

<h1 class="size-lg weight-bold">Sheet Music</h1>
<section class="grid-container">
  {#each data.sheets as sheet}
    <a href={`/sheet-music/${sheet.slug.toString()}`}>
      <div class="ms-card is-hoverable">
        <header class="ms-card__header">
          <div class="ms-card__mast">
            <p class="weight-bold truncate-1">{sheet.piece}</p>
          </div>
        </header>
      </div>
    </a>
  {/each}
</section>