<script lang="ts">
  import type { Optional } from '$lib/types';

  export type SelectFieldOption<T = string> = {
    id?: string;
    label: string;
    value: T;
    subOptions?: SelectFieldOption[];
    disabled?: boolean;
    selected?: boolean;
  };

  let {
    name,
    label,
    placeholder,
    helper,
    error,
    success,
    options = [],
    nativeType = 'default',
    multiple = false,
    value = $bindable(''),
    selectedOptions = $bindable<SelectFieldOption[]>([]),
    disabled = false,
    required = false,
    onselect,
    ondeselect,
    onCreateLabel,
    isCreationEnabled = false,
    ...props
  }: {
    name: string;
    label?: Optional<string>;
    placeholder?: Optional<string>;
    helper?: Optional<string>;
    error?: Optional<boolean>;
    success?: Optional<boolean>;
    options?: SelectFieldOption[];
    nativeType?: 'default' | 'combobox';
    multiple?: boolean;
    value?: string;
    selectedOptions?: SelectFieldOption[];
    disabled?: boolean;
    required?: boolean;
    onselect?: (option: SelectFieldOption) => void;
    ondeselect?: (option: SelectFieldOption) => void;
    onCreateLabel?: Optional<string>;
    isCreationEnabled?: Optional<boolean>;
  } = $props();

  let isOpen = $state(false);

  const selectedValues = $derived(new Set(selectedOptions.map((o) => o.value)));

  const filtered = $derived(
    options
      .filter((o) => !o.disabled)
      .filter((o) => !multiple || !selectedValues.has(o.value))
      .filter((o) => o.label.toLowerCase().includes(value.toLowerCase()))
      .slice(0, 5)
  );

  function handleSelect(option: SelectFieldOption) {
    if (multiple) {
      selectedOptions = [...selectedOptions, option];
      value = '';
      onselect?.(option);
    } else {
      value = option.label;
      onselect?.(option);
      isOpen = false;
    }
  }

  function handleDeselect(option: SelectFieldOption) {
    selectedOptions = selectedOptions.filter((o) => o.value !== option.value);
    ondeselect?.(option);
  }

  function handleKeydown(e: KeyboardEvent, option: SelectFieldOption) {
    if (e.key === 'Enter' || e.key === ' ') handleSelect(option);
  }
</script>

<div class="ms-select-field" class:is-error={error} class:is-success={success}>
  {#if label}
    <label for={name} class="ms-select-field__label">{label}</label>
  {/if}

  {#if nativeType === 'combobox' && multiple}
    <div class="ms-select-field__tag-wrapper">
      {#if selectedOptions.length > 0}
        <div class="ms-select-field__tag-list">
          {#each selectedOptions as option}
            <span
              class="ms-select-field__tag"
              aria-label="Remove {option.label}"
              onclick={() => handleDeselect(option)}
            >
              {option.label}
              <span class="ms-select-field__tag-remove" aria-hidden="true">&times;</span>
            </span>
          {/each}
        </div>
      {/if}

      <input type="hidden" {name} value={selectedOptions.map((o) => o.value).join(',')} />

      <input
        id={name}
        class="ms-select-field__input ms-select-field__input--no-caret"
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
    </div>

    <ul id="{name}--data-list" class="ms-select-field__data-list" class:is-open={isOpen && filtered.length > 0} role="listbox" aria-label={label}>
      {#each filtered as option, i}
        {#if option.subOptions}
          <li
            class="ms-select-field__data-list__item"
            role="option"
            tabindex={i}
            onmousedown={() => handleSelect(option)}
            onkeydown={(e) => handleKeydown(e, option)}
          >
            {option.label}
          </li>
          {#each option.subOptions.filter((o) => !o.disabled) as subOption, subI}
            <li
              class="ms-select-field__data-list__item"
              role="option"
              tabindex={subI}
              onmousedown={() => handleSelect(subOption)}
              onkeydown={(e) => handleKeydown(e, subOption)}
            >
              {subOption.label}
            </li>
          {/each}
        {:else}
          <li
            class="ms-select-field__data-list__item"
            role="option"
            tabindex={i}
            onmousedown={() => handleSelect(option)}
            onkeydown={(e) => handleKeydown(e, option)}
          >
            {option.label}
          </li>
        {/if}
      {/each}
    </ul>

  {:else if nativeType === 'combobox'}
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

    {#if isOpen && (filtered.length > 0 || (options.length < 5 && isCreationEnabled))}
      <ul id="{name}--data-list" class="ms-select-field__data-list is-open" role="listbox" aria-label={label}>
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
        {#if options.length < 5 && onCreateLabel && isCreationEnabled}
          <li class="ms-select-field__data-list__item" role="option">
            {`+ ${onCreateLabel}`}
          </li>
        {/if}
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
      {#if placeholder && !multiple}
        <option value="" disabled hidden>{placeholder}</option>
      {/if}
      {#each options as option}
        {#if option.subOptions}
          <optgroup label={option.label}>
            {#each option.subOptions as subOption}
              <option value={subOption.value} disabled={option.disabled ?? false}>
                {subOption.label}
              </option>
            {/each}
          </optgroup>
        {:else}
          <option value={option.value} disabled={option.disabled ?? false} selected={option.selected ?? false}>
            {option.label}
          </option>
        {/if}
      {/each}
    </select>
  {/if}

  {#if helper}
    <span class="ms-select-field__helper" id="ms-select-field__helper.{name}">
      {helper}
    </span>
  {/if}
</div>