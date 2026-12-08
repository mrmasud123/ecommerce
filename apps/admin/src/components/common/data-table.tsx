"use client";

// Building blocks shared by the admin's data tables (products, categories…).

import { flexRender } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowDownIcon, ArrowUpIcon, BoxIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpDownIcon } from "@/icons";
import { cn } from "@/utils";

export const PAGE_SIZES = [10, 20, 50, 100];

// Tabs above a table, each with an optional count: All (12) · Active (8) · …
export function StatusTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { value: T; label: string; count?: number }[];
  active: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-xl border border-gray-200 bg-white p-1 dark:border-gray-800 dark:bg-white/3">
      {tabs.map((tab) => {
        const isActive = tab.value === active;
        return (
          <button
            key={tab.value || "ALL"}
            type="button"
            onClick={() => onChange(tab.value)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5",
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs",
                  isActive ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-400",
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// The parts of a TanStack header that HeaderContent uses (any table's header fits)
type SortableHeader = {
  isPlaceholder: boolean;
  getContext: () => object;
  column: {
    columnDef: { header?: unknown };
    getCanSort: () => boolean;
    getIsSorted: () => false | "asc" | "desc";
    getToggleSortingHandler: () => ((event: unknown) => void) | undefined;
  };
};

// A header cell's content: plain, or a button that sorts with an arrow showing the direction
export function HeaderContent({ header }: { header: SortableHeader }) {
  if (header.isPlaceholder) return null;
  const column = header.column;
  const label = flexRender(column.columnDef.header as Parameters<typeof flexRender>[0], header.getContext());
  if (!column.getCanSort()) return <>{label}</>;
  const sorted = column.getIsSorted();
  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className="inline-flex items-center gap-1 uppercase hover:text-gray-800 dark:hover:text-white/90"
    >
      {label}
      {sorted === "asc" ? (
        <ArrowUpIcon className="size-3.5 text-brand-500" />
      ) : sorted === "desc" ? (
        <ArrowDownIcon className="size-3.5 text-brand-500" />
      ) : (
        <ChevronUpDownIcon className="size-3.5 opacity-50" />
      )}
    </button>
  );
}

export function EmptyRow({ colSpan, title, children }: { colSpan: number; title: string; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-6 py-16 text-center">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5">
          <BoxIcon className="size-6 text-gray-500" />
        </div>
        <p className="font-semibold text-gray-800 dark:text-white/90">{title}</p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{children}</p>
      </td>
    </tr>
  );
}

// Green "done" or red "failed" line at the top of a table or form
export function MessageBanner({ message }: { message?: { type: "error" | "success"; text: string } }) {
  if (!message) return null;
  return (
    <div
      role={message.type === "error" ? "alert" : "status"}
      className={cn(
        "border-b px-4 py-3 text-sm sm:px-6",
        message.type === "error"
          ? "border-red-100 bg-red-50 text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
          : "border-green-100 bg-green-50 text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400",
      )}
    >
      {message.text}
    </div>
  );
}

// Footer: "Showing 1–20 of 134", rows per page, page buttons
export function Pagination({
  page,
  limit,
  total,
  onPage,
  onLimit,
}: {
  page: number;
  limit: number;
  total: number;
  onPage: (page: number) => void;
  onLimit: (limit: number) => void;
}) {
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  return (
    <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-4 text-sm text-gray-500 sm:flex-row sm:items-center sm:px-6 dark:border-gray-800 dark:text-gray-400">
      <span>
        Showing <b className="font-medium text-gray-800 dark:text-white/90">{from}</b>–
        <b className="font-medium text-gray-800 dark:text-white/90">{to}</b> of{" "}
        <b className="font-medium text-gray-800 dark:text-white/90">{total}</b>
      </span>
      <label className="flex items-center gap-2 sm:ms-4">
        Rows
        <select
          value={limit}
          onChange={(e) => onLimit(Number(e.target.value))}
          className="h-8 rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
      <nav className="flex items-center gap-1 sm:ms-auto" aria-label="Pages">
        <Button variant="outline" size="icon-xs" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
          <ChevronLeftIcon className="size-4 rtl:rotate-180" />
        </Button>
        {pageNumbers(page, pageCount).map((n, i) =>
          n === null ? (
            <span key={`gap-${i}`} className="px-1">
              …
            </span>
          ) : (
            <Button
              key={n}
              variant={n === page ? "default" : "ghost"}
              size="icon-xs"
              onClick={() => onPage(n)}
              aria-current={n === page ? "page" : undefined}
            >
              {n}
            </Button>
          ),
        )}
        <Button
          variant="outline"
          size="icon-xs"
          disabled={page >= pageCount}
          onClick={() => onPage(page + 1)}
          aria-label="Next page"
        >
          <ChevronRightIcon className="size-4 rtl:rotate-180" />
        </Button>
      </nav>
    </div>
  );
}

// [1, null, 4, 5, 6, null, 12]: the current page, its neighbours, the ends, gaps as null
function pageNumbers(current: number, count: number): (number | null)[] {
  const pages = new Set([1, count, current - 1, current, current + 1].filter((n) => n >= 1 && n <= count));
  const sorted = [...pages].sort((a, b) => a - b);
  const result: (number | null)[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) result.push(null);
    result.push(n);
  });
  return result;
}
