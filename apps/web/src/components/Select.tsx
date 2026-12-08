"use client";

import { useId } from "react";
import ReactSelect, { type SingleValue } from "react-select";

// One choice in a <Select>.
// hint: a muted second line in the open list. depth: indent level (e.g. 1 for a sub-category).
// disabled: shown but can't be picked.
export type SelectOption = { value: string; label: string; hint?: string; depth?: number; disabled?: boolean };

type Props = {
  options: SelectOption[];
  // Controlled: pass value + onChange. Uncontrolled (e.g. in a plain GET form): pass defaultValue + name.
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  // Renders a hidden <input name=…> so the choice is sent with the form.
  name?: string;
  // The id of the text box, so a <label htmlFor> points at it.
  inputId?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  // Show an × that resets the choice to "" (nothing chosen).
  clearable?: boolean;
  // Type-to-search; on by default. Turn off for short lists like sort orders.
  searchable?: boolean;
  invalid?: boolean;
  "aria-label"?: string;
  // Rounded-pill box, like the shop's search and filter buttons.
  pill?: boolean;
  // Extra classes for the box itself, e.g. a width.
  className?: string;
};

// A searchable dropdown (react-select) styled to match the storefront's inputs.
// Value in and out is the option's plain string value; "" means nothing chosen.
export default function Select({
  options,
  value,
  defaultValue,
  onChange,
  name,
  inputId,
  placeholder = "Select…",
  required,
  disabled,
  clearable,
  searchable = true,
  invalid,
  "aria-label": ariaLabel,
  pill,
  className = "",
}: Props) {
  // A stable id keeps server- and browser-rendered markup the same (no hydration warning).
  const instanceId = useId();
  const find = (v: string | undefined) => (v === undefined ? undefined : (options.find((o) => o.value === v) ?? null));

  return (
    <ReactSelect<SelectOption, false>
      instanceId={instanceId}
      inputId={inputId}
      name={name}
      options={options}
      value={find(value)}
      defaultValue={find(defaultValue)}
      onChange={(option: SingleValue<SelectOption>) => onChange?.(option?.value ?? "")}
      isOptionDisabled={(o) => Boolean(o.disabled)}
      // Search the label and the hint, case-insensitively
      filterOption={({ data }, input) => `${data.label} ${data.hint ?? ""}`.toLowerCase().includes(input.trim().toLowerCase())}
      placeholder={placeholder}
      required={required}
      isDisabled={disabled}
      isClearable={clearable}
      isSearchable={searchable}
      aria-label={ariaLabel}
      aria-invalid={invalid}
      noOptionsMessage={() => "No matches"}
      formatOptionLabel={(o, { context }) =>
        context === "menu" ? (
          <span className="block" style={{ paddingLeft: `${(o.depth ?? 0) * 1.25}rem` }}>
            {o.depth ? <span className="mr-1 text-muted">↳</span> : null}
            {o.label}
            {o.hint && <span className="block text-xs text-muted">{o.hint}</span>}
          </span>
        ) : (
          o.label
        )
      }
      unstyled
      classNames={{
        container: () => `text-sm ${className}`,
        control: ({ isFocused, isDisabled }) =>
          `${pill ? "min-h-[42px] rounded-full font-medium text-gray-600" : "min-h-[46px] rounded-xl text-ink"} border bg-white px-4 transition-colors ${
            invalid ? "border-sale" : isFocused ? "border-brand" : "border-line hover:border-gray-300"
          } ${isDisabled ? "cursor-not-allowed bg-gray-50 text-gray-500" : "cursor-pointer"}`,
        valueContainer: () => "gap-1 py-1.5",
        placeholder: () => "text-muted",
        input: () => "text-ink",
        indicatorsContainer: () => "gap-1",
        clearIndicator: () => "p-1 text-muted hover:text-sale",
        dropdownIndicator: ({ isFocused }) => `p-1 ${isFocused ? "text-ink" : "text-muted"}`,
        menu: () => "mt-1.5 min-w-full overflow-hidden rounded-xl border border-line bg-white text-ink shadow-lg z-30",
        menuList: () => "max-h-64 py-1",
        option: ({ isFocused, isSelected, isDisabled }) =>
          `px-4 py-2 ${
            isDisabled ? "cursor-not-allowed text-muted" : isSelected ? "bg-brand-light font-medium text-brand-dark" : isFocused ? "bg-gray-50" : ""
          } ${isDisabled ? "" : "cursor-pointer"}`,
        noOptionsMessage: () => "px-4 py-3 text-muted",
      }}
    />
  );
}
