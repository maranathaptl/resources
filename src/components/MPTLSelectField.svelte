<script lang="ts">
  import type { Optional } from '$lib/types';

  export type SelectFieldOption<T = string> = {
    label: string;
    value: T;
    disabled?: boolean;
    selected?: boolean;
  };

  let {
    name,
    label,
    placeholder,
    helper,
    error,
    options = [],
    nativeType = 'default',
    value = $bindable(''),
    disabled = false,
    required = false,
    onselect,
    ...props
  }: {
    name: string;
    label?: Optional<string>;
    placeholder?: Optional<string>;
    helper?: Optional<string>;
    error?: Optional<string>,
    options?: SelectFieldOption[];
    nativeType?: 'default' | 'combobox';
    value?: string;
    disabled?: boolean;
    required?: boolean;
    onselect?: (option: SelectFieldOption) => void;
  } = $props();

  let isOpen = $state(false);

  const filtered = $derived(
    options
      .filter((o) => !o.disabled)
      .filter((o) => o.label.toLowerCase().includes(value.toLowerCase()))
      .slice(0, 5)
  );

  function handleSelect(option: SelectFieldOption) {
    value = option.label;
    onselect?.(option);
    isOpen = false;
  }

  function handleKeydown(e: KeyboardEvent, option: SelectFieldOption) {
    if (e.key === 'Enter' || e.key === ' ') handleSelect(option);
  }
</script>

<div class="ms-select-field" class:is-error={error}>
  {#if label}
    <label for={name} class="ms-select-field__label">{label}</label>
  {/if}

  {#if nativeType === 'combobox'}
    <input type="hidden" {name} {value} />

    <input
      id={name}
      class="ms-select-field__input"
      type="text"
      {placeholder}
      {disabled}
      {required}
      autocomplete="off"
      role="combobox"
      aria-autocomplete="list"
      aria-controls="{name}--data-list"
      aria-expanded={isOpen}
      bind:value
      onfocus={() => (isOpen = true)}
      onblur={() => setTimeout(() => (isOpen = false), 100)}
      {...props}
    />

    {#if isOpen && filtered.length > 0}
      <ul
        id="{name}--data-list"
        class="ms-select-field__data-list"
        role="listbox"
        aria-label={label}
      >
        {#each filtered as option, i}
          <li
            class="ms-select-field__data-list__item"
            role="option"
            aria-selected={value === option.label}
            tabindex={i}
            onmousedown={() => handleSelect(option)}
            onkeydown={(e) => handleKeydown(e, option)}
          >
            {option.label}
          </li>
        {/each}
      </ul>
    {/if}

  {:else}
    <select
      id={name}
      {name}
      class="ms-select-field__input"
      class:is-error={error}
      {disabled}
      {required}
      bind:value
      {...props}
    >
      {#if placeholder}
        <option value="" disabled hidden>{placeholder}</option>
      {/if}
      {#each options as option}
        <option value={option.value} disabled={option.disabled ?? false} selected={option.selected ?? false}>
          {option.label}
        </option>
      {/each}
    </select>
  {/if}

  {#if helper}
    <span class="ms-select-field__helper" id="ms-select-field__helper.{name}">
      {helper}
    </span>
  {/if}
</div>