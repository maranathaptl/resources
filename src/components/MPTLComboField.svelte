<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  export type ComboFieldOption = {
    label: string;
    value: string;
    disabled?: boolean;
  };

  const generatedId = $props.id();

  type Props = Omit<
    HTMLInputAttributes,
    | 'id'
    | 'name'
    | 'value'
    | 'type'
    | 'placeholder'
    | 'disabled'
    | 'required'
    | 'readonly'
    | 'role'
    | 'aria-autocomplete'
    | 'aria-controls'
    | 'aria-expanded'
    | 'aria-haspopup'
    | 'aria-activedescendant'
    | 'aria-invalid'
    | 'aria-describedby'
    | 'oninput'
    | 'onfocus'
    | 'onblur'
    | 'onkeydown'
    | 'onmousedown'
    | 'onsearch'
    | 'onselect'
    | 'class'
  > & {
    id?: string;
    name?: string;
    label: string;
    value?: string;
    options?: ComboFieldOption[];
    createLabel?: string;
    helper?: string;
    placeholder?: string;
    error?: boolean;
    disabled?: boolean;
    required?: boolean;
    readOnly?: boolean;
    onquery?: (query: string) => void;
    onoptionselect?: (option: ComboFieldOption) => void;
    oncreate?: (query: string) => void;
    class?: string;
  };

  let {
    id = generatedId,
    name,
    label,
    value = $bindable(''),
    options = [],
    createLabel,
    helper,
    placeholder = helper || label,
    error = false,
    disabled = false,
    required = false,
    readOnly = false,
    autocomplete = 'off',
    onquery,
    onoptionselect,
    oncreate,
    class: inputClass = '',
    ...inputProps
  }: Props = $props();

  let isFocused = $state(false);
  let isDismissed = $state(false);
  let activeIndex = $state(-1);

  const listId = $derived(`${id}-listbox`);
  const helperId = $derived(`${id}-helper`);
  const hasSearchableContent = $derived(
    value.trim().length > 0 && (Boolean(createLabel) || options.some((option) => !option.disabled))
  );
  const isOpen = $derived(
    isFocused && hasSearchableContent && !isDismissed && !disabled && !readOnly
  );

  function handleInput(query: string) {
    value = query;
    activeIndex = -1;
    isDismissed = false;
    onquery?.(query);
  }

  function moveActiveOption(direction: 1 | -1) {
    const optionCount = options.length + Number(Boolean(createLabel));
    if (optionCount === 0) return;

    const currentIndex =
      activeIndex < 0 || activeIndex >= optionCount
        ? direction === 1
          ? optionCount - 1
          : 0
        : activeIndex;

    for (let offset = 1; offset <= optionCount; offset++) {
      const index = (currentIndex + direction * offset + optionCount) % optionCount;
      const option = options[index];

      if ((index === options.length && createLabel) || (option && !option.disabled)) {
        activeIndex = index;
        return;
      }
    }

    activeIndex = -1;
  }

  function selectOption(index: number) {
    if (index === options.length && createLabel) {
      activeIndex = -1;
      isDismissed = true;
      oncreate?.(value);
      return;
    }

    const option = options[index];
    if (!option || option.disabled) return;

    value = option.label;
    activeIndex = -1;
    isDismissed = true;
    onoptionselect?.(option);
  }

  function handleOptionKeydown(event: KeyboardEvent, index: number) {
    if (event.key !== 'Enter') return;

    event.preventDefault();
    selectOption(index);
  }

  function handleKeydown(event: KeyboardEvent) {
    if (disabled || readOnly || event.isComposing) return;

    if (event.key === 'ArrowDown' && hasSearchableContent) {
      event.preventDefault();
      isFocused = true;
      isDismissed = false;
      moveActiveOption(1);
      return;
    }

    if (event.key === 'ArrowUp' && hasSearchableContent) {
      event.preventDefault();
      isFocused = true;
      isDismissed = false;
      moveActiveOption(-1);
      return;
    }

    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      activeIndex = -1;
      isDismissed = true;
      return;
    }

    if (event.key === 'Enter' && isOpen && activeIndex >= 0) {
      event.preventDefault();
      selectOption(activeIndex);
    }
  }
</script>

<div class="ms-form-field mptl-combo-field" class:is-error={error}>
  <label id="{id}-label" for={id} class="ms-form-field__label">{label}</label>
  <div class="mptl-combo-field__control">
    <input
      {...inputProps}
      {id}
      {name}
      type="text"
      class="ms-form-field__input {inputClass}"
      {placeholder}
      {value}
      {disabled}
      {required}
      readonly={readOnly}
      {autocomplete}
      role="combobox"
      aria-autocomplete="list"
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      aria-controls={isOpen ? listId : undefined}
      aria-activedescendant={isOpen && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={helper ? helperId : undefined}
      oninput={(event) => handleInput(event.currentTarget.value)}
      onfocus={() => {
        isFocused = true;
        isDismissed = false;
      }}
      onblur={() => {
        isFocused = false;
        isDismissed = false;
        activeIndex = -1;
      }}
      onkeydown={handleKeydown}
    />
  </div>
  {#if helper}
    <span id={helperId} class="ms-form-field__helper">{helper}</span>
  {/if}
  {#if isOpen}
    <ul id={listId} class="mptl-combo-field__list" role="listbox" aria-labelledby="{id}-label">
      {#each options as option, index}
        <li
          id="{listId}-{index}"
          class="mptl-combo-field__option"
          class:is-active={activeIndex === index}
          role="option"
          aria-selected={activeIndex === index}
          aria-disabled={option.disabled ?? false}
          onpointermove={(event) => {
            if (event.pointerType === 'mouse' && !option.disabled) activeIndex = index;
          }}
          onpointerdown={(event) => event.preventDefault()}
          onclick={() => selectOption(index)}
          onkeydown={(event) => handleOptionKeydown(event, index)}
        >
          {option.label}
        </li>
      {/each}
      {#if createLabel}
        <li
          id="{listId}-{options.length}"
          class="mptl-combo-field__option"
          class:is-active={activeIndex === options.length}
          role="option"
          aria-selected={activeIndex === options.length}
          aria-disabled="false"
          onpointermove={(event) => {
            if (event.pointerType === 'mouse') activeIndex = options.length;
          }}
          onpointerdown={(event) => event.preventDefault()}
          onclick={() => selectOption(options.length)}
          onkeydown={(event) => handleOptionKeydown(event, options.length)}
        >
          {createLabel}
        </li>
      {/if}
    </ul>
  {/if}
</div>