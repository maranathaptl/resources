<script lang="ts">
  import { handleLinkTarget, handleVariants } from '#lib/helpers';
  import type { Optional } from '#lib/types';

  let {
    children,
    icon,
    class: CLASS,
    type,
    link,
    nativeType = 'button',
    isDisabled = false,
    ...props
  } : {
    children?: Optional<unknown|any>,
    icon?: Optional<unknown|any>
    class?: Optional<any>,
    type?: Optional<string>,
    link?: Optional<string>,
    nativeType?: Optional<'button'|'submit'|'reset'>,
    isDisabled?: Optional<boolean>,
    'aria-label'?: Optional<string>,
    'aria-pressed'?: Optional<boolean>,
    'aria-controls'?: Optional<string>,
    onclick?: (e: any) => void,
  } = $props();
</script>

{#snippet BUTTON_BASE()}
  {#if icon}
    <i class="ms-button__icon">
      {@render icon()}
    </i>
  {/if}
  {#if children}
    <span class="ms-button__label">
      {@render children()}
    </span>
  {/if}
{/snippet}

{#if !link}
  <button class={`ms-button${ handleVariants(type) }${ CLASS ? ' ' + CLASS : '' }`} {...props} type={nativeType} disabled={isDisabled}>
    {@render BUTTON_BASE()}
  </button>
{:else}
  <a class={`ms-button${ handleVariants(type) }${ CLASS ? ' ' + CLASS : '' }${ isDisabled ? ' is-disabled' : '' }`} {...props} aria-disabled={isDisabled} href={link} target={handleLinkTarget(link)}>
    {@render BUTTON_BASE()}
  </a>
{/if}

<style lang="scss">
  .ms-button__icon {
    display: grid;
    place-items: center;
  }
</style>