<script lang="ts">
  import MPTLButton from '#components/MPTLButton.svelte';
  import { page } from '$app/state';
  import type { LyricsResult } from '#lib/types.ts';

  let {
    id,
    lyric,
    ...props
  }: {
    id: string;
    lyric: LyricsResult;
  } = $props();

  let isHighlighted = $derived(id.toLowerCase() === getIdFromHeader(lyric.header));

  function getIdFromHeader(header: string): string {
    const id = header.replace(/\s/g, '-').replace('.', '').toLowerCase();
    return id;
  }

  function copyUrlWithId() {
    const url = new URL(page.url.href);
    url.hash = getIdFromHeader(lyric.header);
    navigator.clipboard.writeText(url.href);
    alert('Url copied to clipboard!');
  }
</script>

<div
  class="mptl-lyric-chunk mb-md"
  class:highlighted={isHighlighted}
  {...props}
>
  <p id={getIdFromHeader(lyric.header)}>
    {@html lyric.content}
  </p>
  <div class="lyric-actions">
    <MPTLButton type="icon-only" aria-label="Copy link to {lyric.header}" onclick={copyUrlWithId}>
      {#snippet icon()}
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 8.25H7.5a2.25 2.25 0 0 0-2.25 2.25v9a2.25 2.25 0 0 0 2.25 2.25h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25H15m0-3-3-3m0 0-3 3m3-3V15" />
        </svg>
      {/snippet}
    </MPTLButton>
  </div>
</div>

<style lang="scss">
  .lyric-actions {
    width: fit-content;
    position: relative;
    opacity: 0;
    pointer-events: none;
  }

  .mptl-lyric-chunk:hover .lyric-actions,
  .mptl-lyric-chunk:focus-within .lyric-actions {
    opacity: 1;
    pointer-events: auto;
  }
</style>