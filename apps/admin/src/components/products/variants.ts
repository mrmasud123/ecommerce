import type { ProductDetail, ProductInput, ProductOption } from "@ecommerce/types";

// How the form holds options and variants, and how they become the API's ProductInput.
//
// Options (product_options / product_option_values): up to 3, e.g. Color: Red, Blue.
// Variants (product_variants): one per combination of option values, e.g. Red / M,
// each with its own SKU, price, stock. A product without options has one variant.

export const MAX_OPTIONS = 3;
export const MAX_VARIANTS = 100;

export type OptionRow = {
  key: string;
  name: string;
  // Comma-separated, as typed: "Red, Blue, Green"
  valuesText: string;
  // Colour swatches by value, for colour options: { Red: "#E53935" }
  swatches: Record<string, string>;
};

// The editable fields of one variant (strings, as typed in the inputs)
export type VariantFields = {
  id?: string; // set for a variant that already exists
  sku: string;
  price: string;
  oldPrice: string;
  stock: string;
  isActive: boolean;
};

export const emptyVariant = (): VariantFields => ({ sku: "", price: "", oldPrice: "", stock: "0", isActive: true });

// "Red / M" — also the key of a variant in the form's state; "" for a product without options
export const comboKey = (values: string[]) => values.join(" / ");

export const isColorOption = (name: string) => /^colou?r$/i.test(name.trim());

export function parseValues(text: string): string[] {
  const seen = new Set<string>();
  return text
    .split(",")
    .map((v) => v.trim())
    .filter((v) => v && !seen.has(v.toLowerCase()) && seen.add(v.toLowerCase()));
}

// The options the admin has filled in (name and at least one value)
export function cleanOptions(rows: OptionRow[]): ProductOption[] {
  return rows
    .map((row) => ({
      name: row.name.trim(),
      values: parseValues(row.valuesText).map((value) => ({
        value,
        swatch: isColorOption(row.name) ? row.swatches[value] || undefined : undefined,
      })),
    }))
    .filter((o) => o.name && o.values.length > 0);
}

// Every combination of option values: [["Red","M"], ["Red","L"], ["Blue","M"], …]
// No options: one combination with no values (the single default variant).
export function combinations(options: ProductOption[]): string[][] {
  return options.reduce<string[][]>(
    (combos, option) => combos.flatMap((combo) => option.values.map((v) => [...combo, v.value])),
    [[]],
  );
}

// The form's starting state from a product being edited
export function fromProduct(product: ProductDetail): { options: OptionRow[]; variants: Record<string, VariantFields> } {
  const options = product.options.map((o, i) => ({
    key: `o${i}`,
    name: o.name,
    valuesText: o.values.map((v) => v.value).join(", "),
    swatches: Object.fromEntries(o.values.filter((v) => v.swatch).map((v) => [v.value, v.swatch!])),
  }));
  const variants = Object.fromEntries(
    product.variants.map((v) => [
      comboKey(v.optionValues),
      {
        id: v.id,
        sku: v.sku,
        price: String(v.price),
        oldPrice: v.oldPrice ? String(v.oldPrice) : "",
        stock: String(v.stock),
        isActive: v.isActive,
      },
    ]),
  );
  return { options, variants };
}

// The variants part of ProductInput, or the first problem found
export function variantsInput(
  options: ProductOption[],
  fields: Record<string, VariantFields>,
): { variants: ProductInput["variants"] } | { error: string } {
  const combos = combinations(options);
  if (combos.length > MAX_VARIANTS) {
    return { error: `These options make ${combos.length} variants; the limit is ${MAX_VARIANTS}.` };
  }
  const variants: ProductInput["variants"] = [];
  for (const combo of combos) {
    const key = comboKey(combo);
    const f = fields[key] ?? emptyVariant();
    const name = key ? `“${key}”` : "the product";
    const price = Number(f.price);
    if (!f.price || !(price > 0)) return { error: `Enter a price for ${name}.` };
    const oldPrice = f.oldPrice ? Number(f.oldPrice) : undefined;
    if (oldPrice !== undefined && !(oldPrice > 0)) return { error: `The old price for ${name} must be more than 0.` };
    const stock = Number(f.stock || 0);
    if (!Number.isInteger(stock) || stock < 0) return { error: `Stock for ${name} must be a whole number, 0 or more.` };
    variants.push({
      id: f.id,
      sku: f.sku.trim() || undefined,
      optionValues: combo,
      price,
      oldPrice,
      stock,
      isActive: f.isActive,
    });
  }
  if (!variants.some((v) => v.isActive)) return { error: "At least one variant must be available for sale." };
  return { variants };
}
