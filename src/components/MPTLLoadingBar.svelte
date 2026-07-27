<script lang="ts">
  import { navigating } from '$app/state';
  import { fade } from 'svelte/transition';

  const CREEP_INTERVAL_MS = 200;
  const CREEP_STEP = 8; // % added per tick while waiting
  const CREEP_CAP = 90; // never creep past this until nav actually finishes
  const FINISH_DELAY_MS = 200; // how long the bar stays at 100% before fading

  let progress = $state(0);
  let visible = $state(false);
  let creepTimer: string | number | NodeJS.Timeout | undefined;
  let finishTimer: string | number | NodeJS.Timeout | undefined;

  $effect(() => {
    if (navigating.to) {
      start();
    } else if (visible) {
      finish();
    }
  });

  function start() {
    clearTimeout(finishTimer);
    clearInterval(creepTimer);

    visible = true;
    progress = 0;

    requestAnimationFrame(() => {
      progress = 20;
    });

    creepTimer = setInterval(() => {
      if (progress < CREEP_CAP) {
        const remaining = CREEP_CAP - progress;
        progress += Math.min(CREEP_STEP, remaining * 0.15);
      }
    }, CREEP_INTERVAL_MS);
  }

  function finish() {
    clearInterval(creepTimer);
    progress = 100;

    finishTimer = setTimeout(() => {
      visible = false;
      progress = 0;
    }, FINISH_DELAY_MS);
  }
</script>

{#if visible}
  <div class="loading-bar-track" out:fade={{ duration: 250 }}>
    <div
      class="loading-bar-fill"
      style="width: {progress}%; transition: width {progress === 100 ? '150ms' : '400ms'} ease-out;"
    ></div>
  </div>
{/if}

<style lang="scss">
  @use '@matteusan/himig' with (
    $module-mode: true
  );

  .loading-bar-track {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 3px;
    z-index: 9999;
    pointer-events: none;
    background: transparent;
  }

  .loading-bar-fill {
    height: 100%;
    background: var(--loading-bar-color, oklch(0.448 0.18 28.695));
    box-shadow: 0 0 8px var(--loading-bar-color, oklch(0.448 0.18 28.695));
  }
</style>