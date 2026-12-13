"use client";

import type { AdminCategory, CategoryInput } from "@ecommerce/types";
import {
  columnVisibilityFeature,
  createColumnHelper,
  flexRender,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnVisibilityState,
  type RowSelectionState,
  type SortingState,
  type Updater,
} from "@tanstack/react-table";
import { useMemo, useState, useTransition } from "react";
import { deleteCategoriesAction, updateCategoriesAction } from "@/app/actions/categories";
import ConfirmDialog from "@/components/common/confirm-dialog";
import { EmptyRow, HeaderContent, MessageBanner, Pagination, StatusTabs } from "@/components/common/data-table";
import SearchSelect from "@/components/common/search-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Switch } from "@/components/ui/switch";
import { Link } from "@/i18n/navigation";
import { FolderIcon, HorizontalDotsIcon, PencilIcon, PlusIcon, SearchIcon, TableIcon, TrashBinIcon } from "@/icons";
import { formatDate } from "@/lib/format";
import { cn } from "@/utils";
import { categoryToInput } from "./category-input";

const features = tableFeatures({ rowSelectionFeature, rowSortingFeature, columnVisibilityFeature });
const columnHelper = createColumnHelper<typeof features, AdminCategory>();

type Tab = "" | "visible" | "hidden" | "featured";
const TOP_LEVEL = "__top";

const HIDEABLE: Record<string, string> = {
  parentName: "Parent",
  productCount: "Products",
  childCount: "Sub-categories",
  sortOrder: "Order",
  commissionRate: "Commission",
  isActive: "Visible",
  isFeatured: "Featured",
  updatedAt: "Updated",
};

const COLUMN_CLASS: Record<string, string> = {
  select: "w-12 ps-5 pe-0 sm:ps-6",
  name: "min-w-64",
  parentName: "min-w-36",
  productCount: "w-24 text-end",
  childCount: "w-32 text-end",
  sortOrder: "w-20 text-end",
  commissionRate: "w-28 text-end",
  isActive: "w-24 text-center",
  isFeatured: "w-24 text-center",
  updatedAt: "min-w-28",
  actions: "w-14 pe-5 sm:pe-6 text-end",
};

const apply = <T,>(updater: Updater<T>, old: T): T =>
  typeof updater === "function" ? (updater as (old: T) => T)(old) : updater;

const plural = (n: number) => (n === 1 ? "1 category" : `${n} categories`);

// All categories come from the API at once (there are only a few dozen), so searching,
// sorting and paging happen here in the browser. Without a sort, the list keeps the
// tree order: each top-level category followed by its sub-categories.
export default function CategoryTable({ categories }: { categories: AdminCategory[] | null }) {
  const [working, startWork] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string }>();

  const all = useMemo(() => categories ?? [], [categories]);
  const parents = useMemo(() => all.filter((c) => !c.parentId), [all]);

  // ─── Filters, sorting, paging ───
  const [tab, setTab] = useState<Tab>("");
  const [search, setSearch] = useState("");
  const [parentFilter, setParentFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const resetPage = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  const counts = {
    "": all.length,
    visible: all.filter((c) => c.isActive).length,
    hidden: all.filter((c) => !c.isActive).length,
    featured: all.filter((c) => c.isFeatured).length,
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all.filter(
      (c) =>
        (tab === "" || (tab === "visible" && c.isActive) || (tab === "hidden" && !c.isActive) || (tab === "featured" && c.isFeatured)) &&
        (!parentFilter || (parentFilter === TOP_LEVEL ? !c.parentId : c.parentId === parentFilter || c.id === parentFilter)) &&
        (!q || c.name.toLowerCase().includes(q) || c.slug.includes(q) || c.parentName?.toLowerCase().includes(q)),
    );
  }, [all, tab, parentFilter, search]);

  const sorted = useMemo(() => {
    const s = sorting[0];
    if (!s) return filtered; // tree order from the API
    const value = (c: AdminCategory): string | number => {
      switch (s.id) {
        case "name":
          return c.name.toLowerCase();
        case "parentName":
          return (c.parentName ?? "").toLowerCase();
        case "updatedAt":
          return c.updatedAt;
        case "commissionRate":
          return c.commissionRate ?? -1;
        default:
          return (c[s.id as keyof AdminCategory] as number) ?? 0;
      }
    };
    return [...filtered].sort((a, b) => {
      const va = value(a);
      const vb = value(b);
      const cmp = va < vb ? -1 : va > vb ? 1 : 0;
      return s.desc ? -cmp : cmp;
    });
  }, [filtered, sorting]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / limit));
  const currentPage = Math.min(page, pageCount);
  const pageRows = useMemo(
    () => sorted.slice((currentPage - 1) * limit, currentPage * limit),
    [sorted, currentPage, limit],
  );
  const treeOrder = sorting.length === 0;
  const isFiltered = Boolean(search || parentFilter || tab);

  // ─── Selection and actions ───
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({ updatedAt: false, sortOrder: false });
  const selected = all.filter((c) => rowSelection[c.id]);
  const [deleting, setDeleting] = useState<AdminCategory[] | null>(null);

  function run(task: () => Promise<{ error?: string }>, success: string) {
    setMessage(undefined);
    startWork(async () => {
      const result = await task();
      if (result.error) setMessage({ type: "error", text: result.error });
      else {
        setMessage({ type: "success", text: success });
        setRowSelection({});
      }
    });
  }

  const update = (rows: AdminCategory[], changes: Partial<CategoryInput>, success: string) =>
    run(() => updateCategoriesAction(rows.map((c) => ({ id: c.id, input: categoryToInput(c, changes) }))), success);

  const remove = (rows: AdminCategory[]) =>
    run(
      // Sub-categories first, so a parent selected together with its children can be deleted too
      () => deleteCategoriesAction([...rows].sort((a, b) => Number(!a.parentId) - Number(!b.parentId)).map((c) => c.id)),
      `${plural(rows.length)} deleted.`,
    );

  // ─── Columns ───
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.display({
          id: "select",
          enableSorting: false,
          enableHiding: false,
          header: ({ table }) => (
            <Checkbox
              aria-label="Select all on this page"
              checked={table.getIsAllPageRowsSelected()}
              indeterminate={table.getIsSomePageRowsSelected()}
              onCheckedChange={(checked) => table.toggleAllPageRowsSelected(Boolean(checked))}
            />
          ),
          cell: ({ row }) => (
            <Checkbox
              aria-label={`Select ${row.original.name}`}
              checked={row.getIsSelected()}
              onCheckedChange={(checked) => row.toggleSelected(Boolean(checked))}
            />
          ),
        }),
        columnHelper.accessor("name", {
          header: "Category",
          enableHiding: false,
          cell: ({ row }) => {
            const c = row.original;
            const indent = treeOrder && Boolean(c.parentId) && !parentFilter;
            return (
              <div className={cn("flex items-center gap-3", indent && "ps-8")}>
                <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-white/5">
                  {c.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.imageUrl} alt="" className="size-full object-cover" />
                  ) : (
                    <FolderIcon className="size-5 text-gray-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <Link
                    href={`/categories/${c.id}`}
                    className="block truncate font-medium text-gray-800 hover:text-brand-500 dark:text-white/90"
                  >
                    {indent && <span className="me-1 text-gray-400">↳</span>}
                    {c.name}
                  </Link>
                  <span className="block truncate text-xs text-gray-500 dark:text-gray-400">/{c.slug}</span>
                </div>
              </div>
            );
          },
        }),
        columnHelper.accessor("parentName", {
          header: "Parent",
          cell: ({ getValue }) =>
            getValue() ? (
              <span className="text-gray-700 dark:text-gray-300">{getValue()}</span>
            ) : (
              <Badge variant="light" color="gray" size="sm">
                Top-level
              </Badge>
            ),
        }),
        columnHelper.accessor("productCount", {
          header: "Products",
          cell: ({ getValue }) => <span className="text-gray-700 dark:text-gray-300">{getValue()}</span>,
        }),
        columnHelper.accessor("childCount", {
          header: "Sub-categories",
          cell: ({ row }) =>
            row.original.parentId ? (
              <span className="text-gray-300 dark:text-gray-600">—</span>
            ) : (
              <span className="text-gray-700 dark:text-gray-300">{row.original.childCount}</span>
            ),
        }),
        columnHelper.accessor("sortOrder", {
          header: "Order",
          cell: ({ getValue }) => <span className="text-gray-500 dark:text-gray-400">{getValue()}</span>,
        }),
        columnHelper.accessor("commissionRate", {
          header: "Commission",
          cell: ({ getValue }) => {
            const rate = getValue();
            return rate === undefined || rate === null ? (
              <span className="text-xs text-gray-400">Vendor&apos;s rate</span>
            ) : (
              <span className="text-gray-700 dark:text-gray-300">{rate}%</span>
            );
          },
        }),
        columnHelper.accessor("isActive", {
          header: "Visible",
          enableSorting: false,
          cell: ({ row }) => (
            <Switch
              checked={row.original.isActive}
              disabled={working}
              onCheckedChange={(checked) =>
                update([row.original], { isActive: Boolean(checked) }, `“${row.original.name}” is now ${checked ? "visible" : "hidden"}.`)
              }
              aria-label={`Show ${row.original.name} on the store`}
            />
          ),
        }),
        columnHelper.accessor("isFeatured", {
          header: "Featured",
          enableSorting: false,
          cell: ({ row }) => (
            <Switch
              checked={row.original.isFeatured}
              disabled={working}
              onCheckedChange={(checked) =>
                update(
                  [row.original],
                  { isFeatured: Boolean(checked) },
                  `“${row.original.name}” is ${checked ? "now featured" : "no longer featured"}.`,
                )
              }
              aria-label={`Feature ${row.original.name} on the home page`}
            />
          ),
        }),
        columnHelper.accessor("updatedAt", {
          header: "Updated",
          cell: ({ getValue }) => <span className="text-gray-500 dark:text-gray-400">{formatDate(getValue())}</span>,
        }),
        columnHelper.display({
          id: "actions",
          enableSorting: false,
          enableHiding: false,
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => {
            const c = row.original;
            return (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="ghost" size="icon-xs" aria-label={`Actions for ${c.name}`} disabled={working} />}
                >
                  <HorizontalDotsIcon className="size-5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-52">
                  <DropdownMenuItem render={<Link href={`/categories/${c.id}`} />}>
                    <PencilIcon className="size-4" />
                    Edit
                  </DropdownMenuItem>
                  {!c.parentId && (
                    <DropdownMenuItem render={<Link href={`/categories/new?parentId=${c.id}`} />}>
                      <PlusIcon className="size-4" />
                      Add sub-category
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => update([c], { isActive: !c.isActive }, `“${c.name}” is now ${c.isActive ? "hidden" : "visible"}.`)}
                  >
                    {c.isActive ? "Hide from the store" : "Show on the store"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      update([c], { isFeatured: !c.isFeatured }, `“${c.name}” is ${c.isFeatured ? "no longer featured" : "now featured"}.`)
                    }
                  >
                    {c.isFeatured ? "Remove from featured" : "Feature on the home page"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => setDeleting([c])}>
                    <TrashBinIcon className="size-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            );
          },
        }),
      ]),
    // update / setDeleting only read stable setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [working, treeOrder, parentFilter],
  );

  const table = useTable({
    features,
    data: pageRows,
    columns,
    getRowId: (row: AdminCategory) => row.id,
    manualSorting: true,
    state: { sorting, rowSelection, columnVisibility },
    onSortingChange: (updater: Updater<SortingState>) => {
      setSorting((old) => apply(updater, old));
      setPage(1);
    },
    onRowSelectionChange: (updater: Updater<RowSelectionState>) => setRowSelection((old) => apply(updater, old)),
    onColumnVisibilityChange: (updater: Updater<ColumnVisibilityState>) => setColumnVisibility((old) => apply(updater, old)),
  });
  const visibleColumnCount = table.getVisibleLeafColumns().length;

  return (
    <div className="space-y-5">
      <StatusTabs<Tab>
        tabs={[
          { value: "", label: "All", count: counts[""] },
          { value: "visible", label: "Visible", count: counts.visible },
          { value: "hidden", label: "Hidden", count: counts.hidden },
          { value: "featured", label: "Featured", count: counts.featured },
        ]}
        active={tab}
        onChange={resetPage(setTab)}
      />

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:px-6 lg:flex-row lg:items-center dark:border-gray-800">
          <InputGroup className="lg:max-w-xs">
            <InputGroupAddon>
              <SearchIcon className="size-5 text-gray-400" />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(e) => resetPage(setSearch)(e.target.value)}
              placeholder="Search name or slug"
              aria-label="Search categories"
            />
          </InputGroup>
          <div className="lg:w-64">
            <SearchSelect
              options={[
                { value: TOP_LEVEL, label: "Top-level only" },
                ...parents.map((p) => ({ value: p.id, label: p.name, hint: `${p.childCount} sub` })),
              ]}
              value={parentFilter}
              onChange={resetPage(setParentFilter)}
              placeholder="All levels"
              clearable
            />
          </div>
          {isFiltered && (
            <Button
              variant="ghost"
              size="sm"
              className="text-brand-500"
              onClick={() => {
                setSearch("");
                setParentFilter("");
                setTab("");
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          )}
          <div className="flex gap-2 lg:ms-auto">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" />}>
                <TableIcon className="size-4" />
                Columns
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-52">
                {/* Base UI needs a group label to sit inside a group */}
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Show columns</DropdownMenuLabel>
                  {table
                    .getAllLeafColumns()
                    .filter((column) => column.getCanHide())
                    .map((column) => (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
                      >
                        {HIDEABLE[column.id] ?? column.id}
                      </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button render={<Link href="/categories/new" />} nativeButton={false}>
              <PlusIcon className="size-4" />
              Add category
            </Button>
          </div>
        </div>

        {/* Bulk actions */}
        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 bg-brand-50/60 px-4 py-3 text-sm sm:px-6 dark:border-gray-800 dark:bg-brand-500/10">
            <span className="me-2 font-medium text-gray-800 dark:text-white/90">{selected.length} selected</span>
            <Button size="xs" variant="outline" disabled={working} onClick={() => update(selected, { isActive: true }, `${plural(selected.length)} shown on the store.`)}>
              Show
            </Button>
            <Button size="xs" variant="outline" disabled={working} onClick={() => update(selected, { isActive: false }, `${plural(selected.length)} hidden.`)}>
              Hide
            </Button>
            <Button size="xs" variant="outline" disabled={working} onClick={() => update(selected, { isFeatured: true }, `${plural(selected.length)} featured.`)}>
              Feature
            </Button>
            <Button size="xs" variant="outline" disabled={working} onClick={() => update(selected, { isFeatured: false }, `${plural(selected.length)} no longer featured.`)}>
              Unfeature
            </Button>
            <Button size="xs" variant="outline" disabled={working} onClick={() => setDeleting(selected)} className="text-red-600 dark:text-red-400">
              Delete
            </Button>
            <Button size="xs" variant="ghost" onClick={() => setRowSelection({})} className="ms-auto">
              Clear selection
            </Button>
          </div>
        )}

        <MessageBanner message={message} />

        <div className={cn("overflow-x-auto transition-opacity", working && "pointer-events-none opacity-60")}>
          <table className="min-w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/60 dark:border-gray-800 dark:bg-white/2">
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => (
                    <th
                      key={header.id}
                      className={cn(
                        "h-11 px-4 py-3 text-start text-xs font-medium tracking-wide text-gray-500 uppercase dark:text-gray-400",
                        COLUMN_CLASS[header.column.id],
                      )}
                    >
                      <HeaderContent header={header} />
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {!categories ? (
                <EmptyRow colSpan={visibleColumnCount} title="Couldn't load categories">
                  The API didn&apos;t answer. Make sure it&apos;s running, then reload the page.
                </EmptyRow>
              ) : pageRows.length === 0 ? (
                <EmptyRow colSpan={visibleColumnCount} title="No categories found">
                  {isFiltered ? (
                    "Try another search or clear the filters."
                  ) : (
                    <>
                      Add your first category to organise products.{" "}
                      <Link href="/categories/new" className="font-medium text-brand-500 hover:underline">
                        Add category
                      </Link>
                    </>
                  )}
                </EmptyRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className={cn(
                      "transition-colors hover:bg-gray-50/70 dark:hover:bg-white/2",
                      row.getIsSelected() && "bg-brand-50/50 dark:bg-brand-500/5",
                      !row.original.isActive && "text-gray-400",
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className={cn("px-4 py-3", COLUMN_CLASS[cell.column.id])}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination page={currentPage} limit={limit} total={sorted.length} onPage={setPage} onLimit={resetPage(setLimit)} />
      </div>

      <ConfirmDialog
        open={deleting !== null}
        title={deleting && deleting.length > 1 ? `Delete ${deleting.length} categories?` : `Delete “${deleting?.[0]?.name}”?`}
        description="This can't be undone. Only empty categories can be deleted: move their products and sub-categories first, or hide the category instead."
        confirmLabel="Delete"
        destructive
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          const rows = deleting ?? [];
          setDeleting(null);
          remove(rows);
        }}
      />
    </div>
  );
}
