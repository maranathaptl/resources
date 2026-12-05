<script lang="ts">
  import { page } from '$app/state';

  let {link} = $props();
  let isActive = $derived(page.url.pathname === link);
</script>

<li class="mptl-navbar__item" class:is-active={isActive}>
  <a href={link}>
    <slot />
  </a>
</li>