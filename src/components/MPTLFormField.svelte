<script lang="ts">
  let {
    label,
    value = $bindable(undefined),
    helper = undefined,
    type = 'text',
    placeholder = helper || label,
    name = undefined,
    error = false,
    isDisabled = false,
    ...props
  } = $props();

  const onInput = (e: any) => (value = e.target.value);
</script>

{#if type === 'textarea'}
<label class="ms-form-field" class:is-error={error}>
  {#if label}
  <span class="ms-form-field__label">{ label }</span>
  {/if}
  <textarea
    {type}
    class="ms-form-field__input"
    {placeholder}
    {name}
    {value}
    disabled={isDisabled}
    {...props}
    on:input={onInput}
  />
  {#if helper}
  <span class="ms-form-field__helper">{ helper }</span>
  {/if}
</label>
{:else}
<label class="ms-form-field" class:is-error={error}>
  {#if label}
  <span class="ms-form-field__label">{ label }</span>
  {/if}
  <input
    {type}
    class="ms-form-field__input"
    {placeholder}
    {name}
    {value}
    disabled={isDisabled}
    {...props}
    on:input={onInput}
  />
  {#if helper}
  <span class="ms-form-field__helper">{ helper }</span>
  {/if}
</label>
{/if}
