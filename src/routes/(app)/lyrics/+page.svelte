<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { browser } from '$app/env';
  import MPTLFormField from '#components/MPTLFormField.svelte';
  import MPTLButton from '#components/MPTLButton.svelte';
  import Lyrics from '#media/lyrics.png.webp';
  import MPTLCard from '#components/MPTLCard.svelte';
  import MPTLCardHeader from '#components/MPTLCardHeader.svelte';

  let { data } = $props();

  let currPage = $state(page.url.searchParams.get('p') || '1');
  let value = $state(page.url.searchParams.get('q') || '');
  let staticValue: string = $state('');

  let songs = $derived(data.songs);
  let count = $derived(data.count);

  $effect(() => {
    currPage = page.url.searchParams.get('p') || '1';
    value = page.url.searchParams.get('q') || '';
  });

  function parseForUrl(title: string): string {
    return title
      .toLowerCase()
      .replace(/[,.?'"/-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
  }

  function navigateToPage(pageNumber: number) {
    if (!browser) return;

    const totalPages = Math.ceil(count / 27);
    const targetPage = Math.min(Math.max(pageNumber, 1), Math.max(totalPages, 1));
    currPage = targetPage.toString();

    const url = new URL(window.location.href);
    url.searchParams.set('p', currPage);
    goto(url.pathname + url.search);
  }

  function nextPage(e: Event) {
    e.preventDefault();
    const currentPage = Number.parseInt(currPage, 10);
    navigateToPage((Number.isNaN(currentPage) ? 1 : currentPage) + 1);
  }

  function prevPage(e: Event) {
    e.preventDefault();
    const currentPage = Number.parseInt(currPage, 10);
    navigateToPage((Number.isNaN(currentPage) ? 1 : currentPage) - 1);
  }

  function handleSearch(e: SubmitEvent) {
    e.preventDefault();
    if (!browser) return;

    const url = new URL(window.location.href);
    staticValue = value.toString();
    if (staticValue) {
      url.searchParams.set('q', staticValue);
    } else {
      url.searchParams.delete('q');
    }
    currPage = '1';
    url.searchParams.set('p', currPage);
    goto(url.pathname + url.search);
  }

  function handlePageChange(e: Event) {
    e.preventDefault();
    const requestedPage = Number.parseInt(currPage, 10);
    navigateToPage(Number.isNaN(requestedPage) ? 1 : requestedPage);
  }
</script>

<svelte:head>
  <title>Lyrics - Maranatha Resources</title>
  <meta name="description" content="Lyrics - Maranatha Resources"/>
  <meta property="og:image" content={Lyrics} />
  <meta name="twitter:image" content={Lyrics} />
</svelte:head>

<section class="mptl-pathbar">
  <nav aria-label="pathbar">
    <ul class="mptl-pathbar__wrapper">
      <li><a href="/">Home</a></li>
      <li class="is-active">Lyrics</li>
    </ul>
  </nav>
</section>

<h1 class="size-lg weight-bold">Lyrics</h1>
<form class="flex flow-row wrap-none gap-sm ai-center" onsubmit={(e) => handleSearch(e)}>
  <MPTLFormField label="Search lyrics" bind:value name="q" />
  <MPTLButton nativeType="submit" type="outlined icon-only">
    {#snippet icon()}
      <svg style="width: 16px; height: 16px" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
        <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
      </svg>
    {/snippet}
  </MPTLButton>
</form>

{#if songs.length > 0}
  <form onsubmit={(e) => handlePageChange(e)}>
    <section class="w-full flex gap-sm jc-center ai-center">
      <MPTLButton nativeType="button" type="outlined icon-only" isDisabled={Number.parseInt(currPage, 10) <= 1} onclick={(e) => prevPage(e)}>
        {#snippet icon()}
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        {/snippet}
      </MPTLButton>
      <input type="text" bind:value={currPage} style="padding: 0.5rem; width: calc(3ch + 1rem); font-size: 14px"> / <span>{Math.ceil(count / 27)}</span>
      <MPTLButton nativeType="button" type="outlined icon-only" isDisabled={Number.parseInt(currPage, 10) >= Math.ceil(count / 27)} onclick={(e) => nextPage(e)}>
        {#snippet icon()}
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
          </svg>
        {/snippet}
      </MPTLButton>
    </section>
  </form>
{/if}

{#if songs.length > 0}
  <section class="grid-container">
    {#each songs as song}
      <MPTLCard type="hoverable" link={`/lyrics/${encodeURI(`${parseForUrl(song.title)}--${song.id}`)}`}>
        <MPTLCardHeader>
          <p class="weight-bold truncate-1">{song.title}</p>
          <small class="small">{song.author === 'Unknown' ? 'Unknown Artist' : song.author }</small>
        </MPTLCardHeader>
      </MPTLCard>
    {/each}
  </section>
{:else}
  <p class="align-center my-xl">No lyrics found with the terms "{staticValue}".</p>
{/if}

{#if songs.length > 0}
  <form onsubmit={(e) => handlePageChange(e)}>
    <section class="w-full flex gap-sm jc-center ai-center">
      <MPTLButton nativeType="button" type="outlined icon-only" isDisabled={Number.parseInt(currPage, 10) <= 1} onclick={(e) => prevPage(e)}>
        {#snippet icon()}
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        {/snippet}
      </MPTLButton>
      <input type="text" bind:value={currPage} style="padding: 0.5rem; width: calc(3ch + 1rem); font-size: 14px"> / <span>{Math.ceil(count / 27)}</span>
      <MPTLButton nativeType="button" type="outlined icon-only" isDisabled={Number.parseInt(currPage, 10) >= Math.ceil(count / 27)} onclick={(e) => nextPage(e)}>
        {#snippet icon()}
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
          </svg>
        {/snippet}
      </MPTLButton>
    </section>
  </form>
{/if}