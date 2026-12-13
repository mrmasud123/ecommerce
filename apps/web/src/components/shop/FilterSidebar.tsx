"use client";

import type { CategorySlug } from "@/lib/data";
import { useCategories } from "@/components/CatalogProvider";
import { categoryStyle } from "@/lib/category-style";
import { formatBDT } from "@/lib/format";

export type Filters = {
  categories: CategorySlug[];
  maxPrice: number;
  inStockOnly: boolean;
};

export default function FilterSidebar({
  filters,
  onChange,
  onClear,
  priceCeiling,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  onClear: () => void;
  priceCeiling: number;
}) {
  const categories = useCategories();
  function toggleCategory(slug: CategorySlug) {
    const exists = filters.categories.includes(slug);
    onChange({
      ...filters,
      categories: exists ? filters.categories.filter((c) => c !== slug) : [...filters.categories, slug],
    });
  }

  const hasActiveFilters = filters.categories.length > 0 || filters.inStockOnly || filters.maxPrice < priceCeiling;

  return (
    <aside className="w-full shrink-0 lg:w-64">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-ink">Filters</h3>
        {hasActiveFilters && (
          <button onClick={onClear} className="text-xs font-medium text-gray-400 hover:text-ink">
            Clear all
          </button>
        )}
      </div>

      <div className="mt-6">
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-400">Category</h4>
        <div className="space-y-1">
          {categories.map((c) => {
            const active = filters.categories.includes(c.slug);
            const Icon = categoryStyle(c.slug).icon;
            return (
              <button
                key={c.slug}
                onClick={() => toggleCategory(c.slug)}
                aria-pressed={active}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                  active ? "bg-ink text-white" : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Icon size={15} className={active ? "text-brand" : "text-gray-400"} />
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-7">
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-400">Max price</h4>
        <input
          type="range"
          min={0}
          max={priceCeiling}
          step={50}
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          aria-label="Maximum price"
          className="w-full accent-ink"
        />
        <div className="mt-1 flex justify-between text-xs text-gray-400">
          <span>{formatBDT(0)}</span>
          <span className="font-semibold text-ink">{formatBDT(filters.maxPrice)}</span>
        </div>
      </div>

      <div className="mt-7">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
            className="h-4 w-4 rounded border-gray-300 text-ink focus:ring-ink"
          />
          In stock only
        </label>
      </div>
    </aside>
  );
}
