<script lang="ts">
  import { handleLinkTarget, handleVariants } from '$lib/helpers';
  import type { Optional } from '$lib/types';

  let {
    children,
    type,
    link
  } : {
    children?: Optional<unknown|any>,
    type?: Optional<string>,
    link?: Optional<string>
  } = $props();
</script>

{#if link}
  <a href={link} target={handleLinkTarget(link)}>
    <div class={`ms-card${ handleVariants(type) }`}>
      {@render children()}
    </div>
  </a>
{:else}
  <div class={`ms-card${ handleVariants(type) }`}>
    {@render children()}
  </div>
{/if}