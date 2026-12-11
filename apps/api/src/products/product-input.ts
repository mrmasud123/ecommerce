// Checks the parts of a product form that the DTO decorators can't: how options and
// variants fit together. Pure functions, so they are easy to test.
import type { ProductInput } from '@ecommerce/types';

export type NormalizedOption = { name: string; values: { value: string; swatch?: string }[] };
export type NormalizedVariant = ProductInput['variants'][number] & { title: string; isActive: boolean };

export type NormalizedProductInput = {
  options: NormalizedOption[];
  variants: NormalizedVariant[];
  images: { url: string; alt?: string }[];
  specifications: { label: string; value: string }[];
  highlights: string[];
  tags: string[];
  // Listing price: the cheapest active variant (or the cheapest variant if none is active)
  price: number;
  oldPrice?: number;
};

const clean = (list: string[] | undefined) => (list ?? []).map((s) => s.trim()).filter(Boolean);

// Returns the cleaned-up input, or a message saying what to fix.
export function normalizeProductInput(input: ProductInput): NormalizedProductInput | { error: string } {
  const options: NormalizedOption[] = (input.options ?? []).map((o) => ({
    name: o.name.trim(),
    values: o.values.map((v) => ({ value: v.value.trim(), swatch: v.swatch?.trim() || undefined })),
  }));

  const optionNames = new Set<string>();
  for (const option of options) {
    if (!option.name) return { error: 'Every option needs a name, e.g. Color' };
    const key = option.name.toLowerCase();
    if (optionNames.has(key)) return { error: `The option "${option.name}" is listed twice` };
    optionNames.add(key);
    if (option.values.length === 0) return { error: `Add at least one value to "${option.name}"` };
    const values = new Set<string>();
    for (const { value } of option.values) {
      if (!value) return { error: `"${option.name}" has an empty value` };
      if (values.has(value.toLowerCase())) return { error: `"${option.name}" lists "${value}" twice` };
      values.add(value.toLowerCase());
    }
  }

  if (input.variants.length === 0) return { error: 'Add at least one variant' };
  if (options.length === 0 && input.variants.length > 1) {
    return { error: 'A product without options has exactly one variant' };
  }

  const combos = new Set<string>();
  const variants: NormalizedVariant[] = [];
  for (const variant of input.variants) {
    const values = variant.optionValues.map((v) => v.trim());
    if (values.length !== options.length) {
      return { error: 'Each variant needs one value for every option' };
    }
    for (let i = 0; i < values.length; i++) {
      if (!options[i].values.some((v) => v.value === values[i])) {
        return { error: `"${values[i]}" is not a value of "${options[i].name}"` };
      }
    }
    const combo = values.join(' / ');
    if (combos.has(combo.toLowerCase())) return { error: `The variant "${combo}" is listed twice` };
    combos.add(combo.toLowerCase());

    if (variant.oldPrice !== undefined && variant.oldPrice <= variant.price) {
      return { error: `Old price must be higher than the price${combo ? ` (${combo})` : ''}, or left empty` };
    }
    variants.push({
      ...variant,
      sku: variant.sku?.trim() || undefined,
      optionValues: values,
      title: combo,
      isActive: variant.isActive ?? true,
    });
  }

  const priced = variants.some((v) => v.isActive) ? variants.filter((v) => v.isActive) : variants;
  const cheapest = priced.reduce((min, v) => (v.price < min.price ? v : min));

  return {
    options,
    variants,
    images: (input.images ?? [])
      .map((img) => ({ url: img.url.trim(), alt: img.alt?.trim() || undefined }))
      .filter((img) => img.url),
    specifications: (input.specifications ?? [])
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
      .filter((s) => s.label && s.value),
    highlights: clean(input.highlights),
    tags: [...new Set(clean(input.tags).map((t) => t.toLowerCase()))],
    price: cheapest.price,
    oldPrice: cheapest.oldPrice,
  };
}
