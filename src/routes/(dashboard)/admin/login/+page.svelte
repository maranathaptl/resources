<script lang="ts">
  import { enhance, type SubmitFunction } from '$app/forms';
  import MPTLButton from '#components/MPTLButton.svelte';
  import MPTLCard from '#components/MPTLCard.svelte';
  import MPTLCardContent from '#components/MPTLCardContent.svelte';
  import MPTLFormField from '#components/MPTLFormField.svelte';
  import type { PageProps } from './$types';

  let { form }: PageProps = $props();

  let isSubmitting = $state(false);
  let passwordVisible = $state(false);
  let message = $derived(form?.message);

  const enhanceForm: SubmitFunction = () => {
    isSubmitting = true;

    return async ({ update }) => {
      await update();
      isSubmitting = false;
    };
  };
</script>

<svelte:head>
  <title>Admin access - Maranatha Resources</title>
  <meta name="description" content="Sign in to Maranatha Resources admin." />
</svelte:head>

{#snippet eyeIconVisible()}
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
</svg>
{/snippet}
{#snippet eyeIconHidden()}
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
  <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
</svg>
{/snippet}

<section class="auth-page w-full max-w-md mx-auto py-xl" aria-label="Admin sign-in">
  <MPTLCard type="raised">
    <MPTLCardContent>
      <form
        method="POST"
        action="?/signIn"
        use:enhance={enhanceForm}
        aria-label="Sign in"
        aria-busy={isSubmitting}
        class="auth-form flex flow-column gap-md"
      >
        <div class="flex flow-row wrap-none gap-sm jc-space-between ai-center auth-password">
          <MPTLFormField
            label="Password"
            type={passwordVisible ? 'text' : 'password'}
            name="password"
            id="auth-password"
            autocomplete="current-password"
            enterkeyhint="done"
            required
          />
          <MPTLButton
            type="outlined icon-only"
            nativeType="button"
            aria-label={passwordVisible ? 'Hide password' : 'Show password'}
            aria-controls="auth-password"
            aria-pressed={passwordVisible}
            isDisabled={isSubmitting}
            onclick={() => (passwordVisible = !passwordVisible)}
            icon={passwordVisible ? eyeIconHidden : eyeIconVisible}
          />
        </div>

        {#if message}
          <p class="auth-alert m-none p-md r-sm fill-surface-300 ink-error-400" role="alert">{message}</p>
        {/if}

        <div aria-live="polite" class="w-full flex flow-row wrap-none jc-end ai-center mt-md">
          <MPTLButton
            type="filled"
            nativeType="submit"
            isDisabled={isSubmitting}
            class="w-full"
          >
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </MPTLButton>
        </div>
      </form>
    </MPTLCardContent>
  </MPTLCard>
</section>

<style lang="scss">
  .auth-form :global(.ms-form-field) {
    width: 100%;
  }

  .auth-password :global(.ms-form-field) {
    flex: 1;
    width: auto;
  }
</style>