"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, LayoutGrid, List, X, PackageSearch, ChevronLeft, ChevronRight } from "lucide-react";
import FilterSidebar, { type Filters } from "./FilterSidebar";
import ProductCard from "./ProductCard";
import Select from "@/components/Select";
import type { CategorySlug, Product } from "@/lib/data";
import { useCategories } from "@/components/CatalogProvider";
import { discountPercent, formatBDT } from "@/lib/format";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "discount", label: "Biggest Discount" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

const PAGE_SIZE = 12;

export default function ShopClient({
  products,
  initial,
}: {
  products: Product[];
  initial: { query: string; categories: CategorySlug[]; sort: SortValue };
}) {
  const categories = useCategories();
  const priceCeiling = useMemo(
    () => Math.ceil(Math.max(...products.map((p) => p.price), 100) / 50) * 50,
    [products],
  );
  const emptyFilters: Filters = { categories: [], maxPrice: priceCeiling, inStockOnly: false };

  const [query, setQuery] = useState(initial.query);
  const [sort, setSort] = useState<SortValue>(initial.sort);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<Filters>({ ...emptyFilters, categories: initial.categories });

  function updateFilters(next: Filters) {
    setFilters(next);
    setPage(1);
  }

  function clearFilters() {
    setFilters(emptyFilters);
    setQuery("");
    setPage(1);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = products.filter((p) => {
      if (q) {
        const haystack = `${p.name} ${p.categoryName} ${p.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters.categories.length && !filters.categories.includes(p.category)) return false;
      if (p.price > filters.maxPrice) return false;
      if (filters.inStockOnly && p.stock <= 0) return false;
      return true;
    });

    const byDiscount = (p: Product) => discountPercent(p.price, p.regularPrice) ?? 0;
    switch (sort) {
      case "newest":
        return [...result].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      case "price-asc":
        return [...result].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...result].sort((a, b) => b.price - a.price);
      case "discount":
        return [...result].sort((a, b) => byDiscount(b) - byDiscount(a));
      default:
        // Featured products first, then the newest
        return [...result].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
  }, [products, query, filters, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const singleCategory = filters.categories.length === 1 ? categories.find((c) => c.slug === filters.categories[0]) : undefined;
  const heading = singleCategory?.name ?? (query ? `Results for “${query}”` : "All Products");

  const activeChips = [
    ...filters.categories.map((slug) => ({
      key: `cat-${slug}`,
      label: categories.find((c) => c.slug === slug)?.name ?? slug,
      onRemove: () => updateFilters({ ...filters, categories: filters.categories.filter((c) => c !== slug) }),
    })),
    ...(filters.maxPrice < priceCeiling
      ? [{ key: "price", label: `Under ${formatBDT(filters.maxPrice)}`, onRemove: () => updateFilters({ ...filters, maxPrice: priceCeiling }) }]
      : []),
    ...(filters.inStockOnly
      ? [{ key: "stock", label: "In stock", onRemove: () => updateFilters({ ...filters, inStockOnly: false }) }]
      : []),
  ];

  const sidebar = (
    <FilterSidebar filters={filters} onChange={updateFilters} onClear={clearFilters} priceCeiling={priceCeiling} />
  );

  return (
    <div className="bg-gray-50">
      <div className="container-x py-8">
        <p className="text-xs text-gray-400">
          <Link href="/" className="hover:text-ink">Home</Link> / <span className="text-ink">Shop</span>
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">{heading}</h1>
          <p className="text-sm text-gray-500">{filtered.length} products found</p>
        </div>
        {singleCategory && <p className="mt-1 text-sm text-gray-500">{singleCategory.description}</p>}

        {/* Category strip */}
        <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          <button
            onClick={() => updateFilters({ ...filters, categories: [] })}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
              filters.categories.length === 0 ? "border-ink bg-ink text-white" : "border-gray-200 bg-white text-gray-600 hover:border-ink hover:text-ink"
            }`}
          >
            All
          </button>
          {categories.map((cat) => {
            const active = filters.categories.length === 1 && filters.categories[0] === cat.slug;
            return (
              <button
                key={cat.slug}
                onClick={() => updateFilters({ ...filters, categories: active ? [] : [cat.slug] })}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                  active ? "border-ink bg-ink text-white" : "border-gray-200 bg-white text-gray-600 hover:border-ink hover:text-ink"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Toolbar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full rounded-full border border-gray-200 bg-white py-2.5 pl-11 pr-4 text-sm outline-none focus:border-ink"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:border-ink hover:text-ink lg:hidden"
            >
              <SlidersHorizontal size={15} />
              Filters
            </button>

            <Select
              value={sort}
              onChange={(v) => {
                setSort(v as SortValue);
                setPage(1);
              }}
              aria-label="Sort products"
              options={SORT_OPTIONS.map((opt) => ({ value: opt.value, label: `Sort: ${opt.label}` }))}
              searchable={false}
              pill
              className="min-w-0 flex-1 sm:w-56 sm:flex-none"
            />

            <div className="hidden shrink-0 rounded-full border border-gray-200 bg-white p-1 sm:flex">
              <button
                onClick={() => setView("grid")}
                aria-label="Grid view"
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${view === "grid" ? "bg-ink text-white" : "text-gray-400 hover:text-ink"}`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => setView("list")}
                aria-label="List view"
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${view === "list" ? "bg-ink text-white" : "text-gray-400 hover:text-ink"}`}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {activeChips.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                onClick={chip.onRemove}
                className="flex items-center gap-1.5 rounded-full bg-ink/5 px-3 py-1.5 text-xs font-medium text-ink hover:bg-ink/10"
              >
                {chip.label}
                <X size={12} />
              </button>
            ))}
          </div>
        )}

        <div className="mt-8 flex gap-8">
          <div className="hidden lg:block">
            <div className="sticky top-40">{sidebar}</div>
          </div>

          <div className="min-w-0 flex-1">
            {pageItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-4 py-20 text-center">
                <PackageSearch size={40} className="text-gray-300" />
                <p className="mt-4 font-semibold text-ink">No products match your search</p>
                <p className="mt-1 text-sm text-gray-400">Try a different word or clear the filters.</p>
                <button onClick={clearFilters} className="mt-4 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white hover:bg-ink/90">
                  Clear filters
                </button>
              </div>
            ) : (
              <motion.div
                key={`${page}-${sort}-${query}-${filters.categories.join(",")}-${filters.maxPrice}-${filters.inStockOnly}-${view}`}
                initial="hidden"
                animate="visible"
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
                className={view === "grid" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4" : "flex flex-col gap-4"}
              >
                {pageItems.map((product) => (
                  <ProductCard key={product.id} product={product} view={view} />
                ))}
              </motion.div>
            )}

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  aria-label="Previous page"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-ink hover:text-ink disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                </button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    aria-current={page === i + 1 ? "page" : undefined}
                    className={`h-9 w-9 rounded-full text-sm font-medium transition-colors ${
                      page === i + 1 ? "bg-ink text-white" : "text-gray-500 hover:bg-gray-100"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  aria-label="Next page"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-ink hover:text-ink disabled:opacity-40"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileFiltersOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-80 max-w-[85%] overflow-y-auto bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-bold text-ink">Filters</span>
              <button onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">
                <X size={18} className="text-gray-400" />
              </button>
            </div>
            {sidebar}
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-full bg-ink py-3 text-sm font-semibold text-white"
            >
              Show {filtered.length} results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
