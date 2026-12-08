<script lang="ts">
  import type { LyricsResult } from '#lib/types.ts';

  let {
    id,
    lyric,
    ...props
  }: {
    id: string;
    lyric: LyricsResult;
  } = $props();

  function getIdFromHeader(header: string): string {
    const id = header.replace(/\s/g, '-').replace('.', '').toLowerCase();
    return id;
  }
</script>

<div
  class="mptl-lyric-chunk mb-md"
  {...props}
>
  <p id={getIdFromHeader(lyric.header)}>
    {@html lyric.content}
  </p>
</div>

<style lang="scss">
  //
</style>