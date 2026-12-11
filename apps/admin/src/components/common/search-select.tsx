"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { cn } from "@/utils";

// One choice. depth: indent level (1 for a sub-category). hint: muted text after the label.
export type SearchOption = { value: string; label: string; hint?: string; depth?: number };

// A searchable dropdown (type to filter), built on the template's Combobox.
// Value in and out is the option's plain string value; "" means nothing chosen.
export default function SearchSelect({
  options,
  value,
  onChange,
  placeholder = "Select…",
  emptyText = "No matches",
  clearable = false,
  invalid = false,
  disabled = false,
  id,
  className,
}: {
  options: SearchOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  clearable?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}) {
  const selected = options.find((o) => o.value === value) ?? null;

  return (
    <Combobox<SearchOption>
      items={options}
      value={selected}
      onValueChange={(option) => onChange(option?.value ?? "")}
      itemToStringLabel={(option) => option.label}
      isItemEqualToValue={(a, b) => a.value === b.value}
      disabled={disabled}
    >
      <ComboboxInput
        id={id}
        placeholder={placeholder}
        showTrigger
        showClear={clearable && Boolean(selected)}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className={className}
      />
      <ComboboxContent>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        <ComboboxList>
          {(option: SearchOption) => (
            <ComboboxItem key={option.value} value={option}>
              <span className={cn("truncate", option.depth ? "ps-4 text-gray-600 dark:text-gray-400" : "")}>
                {option.depth ? "↳ " : ""}
                {option.label}
              </span>
              {option.hint && <span className="ms-auto text-xs text-gray-400">{option.hint}</span>}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
