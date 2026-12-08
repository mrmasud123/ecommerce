"use client";

import { useState } from "react";
import { Labeled } from "@/components/common/form-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PlusIcon, TrashBinIcon } from "@/icons";
import { cn } from "@/utils";
import { newKey } from "./image-uploader";
import {
  MAX_OPTIONS,
  MAX_VARIANTS,
  cleanOptions,
  comboKey,
  combinations,
  emptyVariant,
  isColorOption,
  parseValues,
  type OptionRow,
  type VariantFields,
} from "./variants";

type Setter<T> = (value: T | ((old: T) => T)) => void;

const cellInput = "h-9 rounded-lg px-3 text-sm";

// Options (Color, Size…) and the price, stock and SKU of each variant.
export default function VariantsEditor({
  options,
  setOptions,
  variants,
  setVariants,
}: {
  options: OptionRow[];
  setOptions: Setter<OptionRow[]>;
  variants: Record<string, VariantFields>;
  setVariants: Setter<Record<string, VariantFields>>;
}) {
  const clean = cleanOptions(options);
  const combos = combinations(clean);
  const hasOptions = clean.length > 0;

  const field = (key: string) => variants[key] ?? emptyVariant();
  const update = (key: string, changes: Partial<VariantFields>) =>
    setVariants((old) => ({ ...old, [key]: { ...(old[key] ?? emptyVariant()), ...changes } }));
  const updateOption = (key: string, changes: Partial<OptionRow>) =>
    setOptions((old) => old.map((o) => (o.key === key ? { ...o, ...changes } : o)));

  // "Apply to all": the same price / old price / stock for every variant
  const [bulk, setBulk] = useState({ price: "", oldPrice: "", stock: "" });
  function applyToAll() {
    setVariants((old) => {
      const next = { ...old };
      for (const combo of combos) {
        const key = comboKey(combo);
        next[key] = {
          ...(next[key] ?? emptyVariant()),
          ...(bulk.price && { price: bulk.price }),
          ...(bulk.oldPrice && { oldPrice: bulk.oldPrice }),
          ...(bulk.stock && { stock: bulk.stock }),
        };
      }
      return next;
    });
  }

  return (
    <div className="space-y-6">
      {/* Options */}
      <div className="space-y-3">
        {options.map((option) => {
          const values = parseValues(option.valuesText);
          return (
            <div key={option.key} className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <div className="grid gap-3 sm:grid-cols-[180px_1fr_auto]">
                <Input
                  value={option.name}
                  maxLength={40}
                  onChange={(e) => updateOption(option.key, { name: e.target.value })}
                  placeholder="Option, e.g. Color"
                  aria-label="Option name"
                />
                <Input
                  value={option.valuesText}
                  onChange={(e) => updateOption(option.key, { valuesText: e.target.value })}
                  placeholder="Values, separated by commas: Red, Blue, Green"
                  aria-label="Option values"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setOptions((old) => old.filter((o) => o.key !== option.key))}
                  aria-label="Remove option"
                  className="text-red-600"
                >
                  <TrashBinIcon className="size-4" />
                </Button>
              </div>
              {/* Colour swatches, for a Color option */}
              {isColorOption(option.name) && values.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {values.map((value) => (
                    <label
                      key={value}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 py-1 ps-1 pe-3 text-xs text-gray-700 dark:border-gray-800 dark:text-gray-300"
                    >
                      <input
                        type="color"
                        value={option.swatches[value] ?? "#cccccc"}
                        onChange={(e) =>
                          updateOption(option.key, { swatches: { ...option.swatches, [value]: e.target.value } })
                        }
                        className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
                        aria-label={`Swatch colour for ${value}`}
                      />
                      {value}
                    </label>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {options.length < MAX_OPTIONS && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setOptions((old) => [...old, { key: newKey(), name: "", valuesText: "", swatches: {} }])}
          >
            <PlusIcon className="size-4" />
            {options.length === 0 ? "Add options like size or colour" : "Add another option"}
          </Button>
        )}
      </div>

      {/* Variants */}
      {!hasOptions ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Labeled label="Price (৳)" required>
            <Input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={field("").price}
              onChange={(e) => update("", { price: e.target.value })}
              placeholder="0.00"
            />
          </Labeled>
          <Labeled label="Old price (৳)" hint="Shown crossed out when higher than the price">
            <Input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={field("").oldPrice}
              onChange={(e) => update("", { oldPrice: e.target.value })}
              placeholder="Optional"
            />
          </Labeled>
          <Labeled label="Stock" required>
            <Input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={field("").stock}
              onChange={(e) => update("", { stock: e.target.value })}
            />
          </Labeled>
          <Labeled label="SKU" hint="Made automatically when empty">
            <Input
              value={field("").sku}
              maxLength={64}
              onChange={(e) => update("", { sku: e.target.value })}
              placeholder="e.g. KTL-18-SS"
            />
          </Labeled>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-end gap-2 rounded-xl bg-gray-50 p-3 dark:bg-white/3">
            <span className="w-full text-xs font-medium text-gray-500 dark:text-gray-400">
              Set the same values for all {combos.length} variants
            </span>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={bulk.price}
              onChange={(e) => setBulk((b) => ({ ...b, price: e.target.value }))}
              placeholder="Price"
              aria-label="Price for all"
              className={cn(cellInput, "w-28")}
            />
            <Input
              type="number"
              min="0"
              step="0.01"
              value={bulk.oldPrice}
              onChange={(e) => setBulk((b) => ({ ...b, oldPrice: e.target.value }))}
              placeholder="Old price"
              aria-label="Old price for all"
              className={cn(cellInput, "w-28")}
            />
            <Input
              type="number"
              min="0"
              step="1"
              value={bulk.stock}
              onChange={(e) => setBulk((b) => ({ ...b, stock: e.target.value }))}
              placeholder="Stock"
              aria-label="Stock for all"
              className={cn(cellInput, "w-24")}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={applyToAll}
              disabled={!bulk.price && !bulk.oldPrice && !bulk.stock}
            >
              Apply to all
            </Button>
          </div>

          {combos.length > MAX_VARIANTS ? (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              These options make {combos.length} variants; the limit is {MAX_VARIANTS}. Remove some values.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 uppercase dark:bg-white/3 dark:text-gray-400">
                  <tr>
                    <th className="px-3 py-2.5 text-start font-medium">Variant</th>
                    <th className="px-3 py-2.5 text-start font-medium">Price (৳) *</th>
                    <th className="px-3 py-2.5 text-start font-medium">Old price</th>
                    <th className="px-3 py-2.5 text-start font-medium">Stock *</th>
                    <th className="px-3 py-2.5 text-start font-medium">SKU</th>
                    <th className="px-3 py-2.5 text-center font-medium">For sale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {combos.map((combo) => {
                    const key = comboKey(combo);
                    const f = field(key);
                    return (
                      <tr key={key} className={cn(!f.isActive && "opacity-50")}>
                        <td className="px-3 py-2 font-medium whitespace-nowrap text-gray-800 dark:text-white/90">{key}</td>
                        <td className="px-3 py-2">
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={f.price}
                            onChange={(e) => update(key, { price: e.target.value })}
                            aria-label={`Price of ${key}`}
                            className={cn(cellInput, "w-28")}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={f.oldPrice}
                            onChange={(e) => update(key, { oldPrice: e.target.value })}
                            aria-label={`Old price of ${key}`}
                            className={cn(cellInput, "w-28")}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            type="number"
                            min="0"
                            step="1"
                            value={f.stock}
                            onChange={(e) => update(key, { stock: e.target.value })}
                            aria-label={`Stock of ${key}`}
                            className={cn(cellInput, "w-24")}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            value={f.sku}
                            maxLength={64}
                            onChange={(e) => update(key, { sku: e.target.value })}
                            placeholder="Auto"
                            aria-label={`SKU of ${key}`}
                            className={cn(cellInput, "w-44")}
                          />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <Switch
                            checked={f.isActive}
                            onCheckedChange={(checked) => update(key, { isActive: Boolean(checked) })}
                            aria-label={`${key} is for sale`}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
