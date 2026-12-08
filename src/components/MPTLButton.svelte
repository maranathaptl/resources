<script lang="ts">
  import { handleLinkTarget, handleVariants } from '#lib/helpers';

  interface MPTLButtonProps {
    children?: unknown|any;
    icon?: unknown|any;
    class?: any;
    type?: string;
    link?: string;
    nativeType?: 'button'|'submit'|'reset';
    isDisabled?: boolean;
    'aria-label'?: string;
    'aria-pressed'?: boolean;
    'aria-controls'?: string;
    onclick?: (e: any) => void;
  }

  let {
    children,
    icon,
    class: CLASS,
    type,
    link,
    nativeType = 'button',
    isDisabled = false,
    ...props
  } : MPTLButtonProps = $props();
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