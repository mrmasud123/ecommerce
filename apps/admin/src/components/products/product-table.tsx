"use client";

import type { Paginated, Product, ProductStatus, ProductStatusCounts } from "@ecommerce/types";
import {
  columnVisibilityFeature,
  createColumnHelper,
  flexRender,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type RowSelectionState,
  type SortingState,
  type Updater,
  type ColumnVisibilityState,
} from "@tanstack/react-table";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { deleteProductsAction, setProductStatusAction } from "@/app/actions/products";
import SearchSelect, { type SearchOption } from "@/components/common/search-select";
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
import { Link, useRouter } from "@/i18n/navigation";
import {
  BoxIcon,
  HorizontalDotsIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  StarFilledIcon,
  TableIcon,
  TrashBinIcon,
} from "@/icons";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/utils";
import ConfirmDialog from "@/components/common/confirm-dialog";
import { EmptyRow, HeaderContent, MessageBanner, Pagination, StatusTabs } from "@/components/common/data-table";
import { PRODUCT_STATUSES, ProductStatusBadge } from "./product-status";
import RejectDialog from "./reject-dialog";

const features = tableFeatures({ rowSelectionFeature, rowSortingFeature, columnVisibilityFeature });
const columnHelper = createColumnHelper<typeof features, Product>();

// Columns the admin can hide, with the label shown in the "Columns" menu
const HIDEABLE: Record<string, string> = {
  category: "Category",
  // vendorName: "Vendor",
  price: "Price",
  stock: "Stock",
  status: "Status",
  // isFeatured: "Featured",
  soldCount: "Sold",
  rating: "Rating",
  // createdAt: "Created",
  // updatedAt: "Updated",
};

// Header and cell padding / width per column
const COLUMN_CLASS: Record<string, string> = {
  select: "w-12 ps-5 pe-0 sm:ps-6",
  name: "min-w-72",
  category: "min-w-36",
  // vendorName: "min-w-36",
  price: "min-w-28 text-end",
  stock: "min-w-32",
  status: "min-w-28",
  // isFeatured: "w-24 text-center",
  soldCount: "w-20 text-end",
  rating: "min-w-24",
  // createdAt: "min-w-28",
  // updatedAt: "min-w-28",
  actions: "w-14 pe-5 sm:pe-6 text-end",
};

const apply = <T,>(updater: Updater<T>, old: T): T =>
  typeof updater === "function" ? (updater as (old: T) => T)(old) : updater;

export type ProductTableProps = {
  data: Paginated<Product> | null; // null: the API could not be reached
  counts: ProductStatusCounts | null;
  categoryOptions: SearchOption[];
  vendorOptions: SearchOption[];
};

export default function ProductTable({ data, counts, categoryOptions, vendorOptions }: ProductTableProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [navigating, startNavigation] = useTransition();
  const [working, startWork] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string }>();

  // ─── URL state: filters, sorting and page live in the address bar ───
  const status = (params.get("status") ?? "") as ProductStatus | "";
  const categoryId = params.get("categoryId") ?? "";
  const vendorId = params.get("vendorId") ?? "";
  const sort = params.get("sort") ?? "updatedAt";
  const order = params.get("order") === "asc" ? "asc" : "desc";
  const page = data?.page ?? 1;
  const limit = data?.limit ?? 20;
  const total = data?.total ?? 0;

  // Change some URL params; any filter change goes back to page 1
  function navigate(changes: Record<string, string | number | undefined>, resetPage = true) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === undefined || value === "") next.delete(key);
      else next.set(key, String(value));
    }
    if (resetPage && !("page" in changes)) next.delete("page");
    const qs = next.toString();
    startNavigation(() => router.push(qs ? `/products?${qs}` : "/products"));
  }

  // Search box: update the URL 400 ms after the admin stops typing
  const [search, setSearch] = useState(params.get("q") ?? "");
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  function onSearch(value: string) {
    setSearch(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => navigate({ q: value.trim() }), 400);
  }

  const filtered = Boolean(params.get("q") || categoryId || vendorId);
  function clearFilters() {
    setSearch("");
    navigate({ q: undefined, categoryId: undefined, vendorId: undefined });
  }

  // ─── Table state ───
  const sorting: SortingState = [{ id: sort, desc: order === "desc" }];
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({
    rating: false,
    createdAt: false,
  });

  const items = useMemo(() => data?.items ?? [], [data]);
  // Selections from another page or filter don't count
  const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id] && items.some((p) => p.id === id));

  // ─── Actions ───
  const [rejecting, setRejecting] = useState<string[] | null>(null);
  const [deleting, setDeleting] = useState<string[] | null>(null);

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

  const changeStatus = (ids: string[], next: ProductStatus) => {
    if (next === "REJECTED") return setRejecting(ids);
    const label = PRODUCT_STATUSES.find((s) => s.value === next)!.label.toLowerCase();
    run(() => setProductStatusAction(ids, next), `${plural(ids.length)} marked ${label}.`);
  };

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
          header: "Product",
          enableHiding: false,
          cell: ({ row }) => {
            const p = row.original;
            return (
              <div className="flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-white/5">
                  {p.imageUrl ? (
                    // Images can come from any host, so a plain <img> instead of next/image
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imageUrl} alt="" className="size-full object-cover" />
                  ) : (
                    <BoxIcon className="size-5 text-gray-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <Link
                    href={`/products/${p.id}`}
                    className="block truncate font-medium text-gray-800 hover:text-brand-500 dark:text-white/90"
                  >
                    {p.name}
                  </Link>
                  <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
                    {p.sku ? `SKU ${p.sku}` : p.slug}
                    {p.variantCount > 1 && ` · ${p.variantCount} variants`}
                  </span>
                </div>
              </div>
            );
          },
        }),
        columnHelper.accessor("categoryName", {
          id: "category",
          header: "Category",
          enableSorting: false,
          cell: ({ getValue }) => <span className="text-gray-700 dark:text-gray-300">{getValue()}</span>,
        }),
        // columnHelper.accessor("vendorName", {
        //   header: "Vendor",
        //   enableSorting: false,
        //   cell: ({ getValue }) => <span className="text-gray-700 dark:text-gray-300">{getValue()}</span>,
        // }),
        columnHelper.accessor("price", {
          header: "Price",
          cell: ({ row }) => (
            <div>
              <span className="font-medium text-gray-800 dark:text-white/90">{formatBDT(row.original.price)}</span>
              {row.original.oldPrice && row.original.oldPrice > row.original.price && (
                <span className="block text-xs text-gray-400 line-through">{formatBDT(row.original.oldPrice)}</span>
              )}
            </div>
          ),
        }),
        columnHelper.accessor("stock", {
          header: "Stock",
          enableSorting: false,
          cell: ({ row }) => {
            const { stock, lowStock } = row.original;
            return (
              <div className="flex items-center gap-2">
                <span className="text-gray-800 dark:text-white/90">{stock}</span>
                {stock === 0 ? (
                  <Badge variant="light" color="error" size="sm">
                    Out of stock
                  </Badge>
                ) : (
                  lowStock && (
                    <Badge variant="light" color="warning" size="sm">
                      Low
                    </Badge>
                  )
                )}
              </div>
            );
          },
        }),
        columnHelper.accessor("status", {
          header: "Status",
          enableSorting: false,
          cell: ({ getValue }) => <ProductStatusBadge status={getValue()} />,
        }),
        // columnHelper.accessor("isFeatured", {
        //   header: "Featured",
        //   enableSorting: false,
        //   cell: ({ getValue }) =>
        //     getValue() ? (
        //       <StarFilledIcon className="mx-auto size-4 text-amber-400" aria-label="Featured" />
        //     ) : (
        //       <span className="text-gray-300 dark:text-gray-600">—</span>
        //     ),
        // }),
        columnHelper.accessor("soldCount", {
          header: "Sold",
          cell: ({ getValue }) => <span className="text-gray-700 dark:text-gray-300">{getValue()}</span>,
        }),
        columnHelper.accessor("rating", {
          header: "Rating",
          cell: ({ row }) =>
            row.original.reviewCount > 0 ? (
              <span className="inline-flex items-center gap-1 text-gray-700 dark:text-gray-300">
                <StarFilledIcon className="size-3.5 text-amber-400" />
                {row.original.rating.toFixed(1)}
                <span className="text-xs text-gray-400">({row.original.reviewCount})</span>
              </span>
            ) : (
              <span className="text-xs text-gray-400">No reviews</span>
            ),
        }),
        // columnHelper.accessor("createdAt", {
        //   header: "Created",
        //   cell: ({ getValue }) => <span className="text-gray-500 dark:text-gray-400">{formatDate(getValue())}</span>,
        // }),
        // columnHelper.accessor("updatedAt", {
        //   header: "Updated",
        //   cell: ({ getValue }) => <span className="text-gray-500 dark:text-gray-400">{formatDate(getValue())}</span>,
        // }),
        columnHelper.display({
          id: "actions",
          enableSorting: false,
          enableHiding: false,
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => (
            <RowActions
              product={row.original}
              disabled={working}
              onStatus={(next) => changeStatus([row.original.id], next)}
              onDelete={() => setDeleting([row.original.id])}
            />
          ),
        }),
      ]),
    // changeStatus only reads stable setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [working],
  );

  const table = useTable({
    features,
    data: items,
    columns,
    getRowId: (row: Product) => row.id,
    manualSorting: true,
    enableSortingRemoval: false,
    state: { sorting, rowSelection, columnVisibility },
    onSortingChange: (updater: Updater<SortingState>) => {
      const next = apply(updater, sorting)[0];
      if (next) navigate({ sort: next.id, order: next.desc ? "desc" : "asc" });
    },
    onRowSelectionChange: (updater: Updater<RowSelectionState>) => setRowSelection((old) => apply(updater, old)),
    onColumnVisibilityChange: (updater: Updater<ColumnVisibilityState>) =>
      setColumnVisibility((old) => apply(updater, old)),
  });

  const visibleColumnCount = table.getVisibleLeafColumns().length;

  return (
    <div className="space-y-5">
      <StatusTabs
        tabs={[{ value: "" as ProductStatus | "", label: "All" }, ...PRODUCT_STATUSES].map((tab) => ({
          value: tab.value,
          label: tab.label,
          count: counts?.[tab.value || "ALL"],
        }))}
        active={status}
        onChange={(value) => navigate({ status: value })}
      />

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        {/* Toolbar: search, filters, columns, add */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:px-6 lg:flex-row lg:items-center dark:border-gray-800">
          <InputGroup className="lg:max-w-xs">
            <InputGroupAddon>
              <SearchIcon className="size-5 text-gray-400" />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search name, slug or SKU"
              aria-label="Search products"
            />
          </InputGroup>
          <div className="grid gap-3 sm:grid-cols-2 lg:w-md">
            <SearchSelect
              options={categoryOptions}
              value={categoryId}
              onChange={(v) => navigate({ categoryId: v })}
              placeholder="All categories"
              clearable
            />
            <SearchSelect
              options={vendorOptions}
              value={vendorId}
              onChange={(v) => navigate({ vendorId: v })}
              placeholder="All vendors"
              clearable
            />
          </div>
          {filtered && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-brand-500">
              Clear filters
            </Button>
          )}

          <div className="flex gap-2 lg:ms-auto">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" size="default" />}>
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
            <Button render={<Link href="/products/new" />} nativeButton={false}>
              <PlusIcon className="size-4" />
              Add product
            </Button>
          </div>
        </div>

        {/* Bulk actions, when rows are selected */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 bg-brand-50/60 px-4 py-3 text-sm sm:px-6 dark:border-gray-800 dark:bg-brand-500/10">
            <span className="me-2 font-medium text-gray-800 dark:text-white/90">{selectedIds.length} selected</span>
            <Button size="xs" variant="outline" disabled={working} onClick={() => changeStatus(selectedIds, "ACTIVE")}>
              Activate
            </Button>
            <Button size="xs" variant="outline" disabled={working} onClick={() => changeStatus(selectedIds, "DRAFT")}>
              Move to draft
            </Button>
            <Button size="xs" variant="outline" disabled={working} onClick={() => changeStatus(selectedIds, "ARCHIVED")}>
              Archive
            </Button>
            <Button size="xs" variant="outline" disabled={working} onClick={() => setRejecting(selectedIds)}>
              Reject
            </Button>
            <Button
              size="xs"
              variant="outline"
              disabled={working}
              onClick={() => setDeleting(selectedIds)}
              className="text-red-600 dark:text-red-400"
            >
              Delete
            </Button>
            <Button size="xs" variant="ghost" onClick={() => setRowSelection({})} className="ms-auto">
              Clear selection
            </Button>
          </div>
        )}

        <MessageBanner message={message} />

        {/* The table */}
        <div className={cn("overflow-x-auto transition-opacity", (navigating || working) && "pointer-events-none opacity-60")}>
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
              {!data ? (
                <EmptyRow colSpan={visibleColumnCount} title="Couldn't load products">
                  The API didn&apos;t answer. Make sure it&apos;s running, then reload the page.
                </EmptyRow>
              ) : items.length === 0 ? (
                <EmptyRow colSpan={visibleColumnCount} title="No products found">
                  {filtered || status ? (
                    "Try another search or clear the filters."
                  ) : (
                    <>
                      Add your first product to start selling.{" "}
                      <Link href="/products/new" className="font-medium text-brand-500 hover:underline">
                        Add product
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

        <Pagination
          page={page}
          limit={limit}
          total={total}
          onPage={(n) => navigate({ page: n }, false)}
          onLimit={(n) => navigate({ limit: n })}
        />
      </div>

      <RejectDialog
        open={rejecting !== null}
        count={rejecting?.length ?? 0}
        onClose={() => setRejecting(null)}
        onConfirm={(reason) => {
          const ids = rejecting ?? [];
          setRejecting(null);
          run(() => setProductStatusAction(ids, "REJECTED", reason), `${plural(ids.length)} rejected.`);
        }}
      />
      <ConfirmDialog
        open={deleting !== null}
        title={deleting && deleting.length > 1 ? `Delete ${deleting.length} products?` : "Delete this product?"}
        description="This can't be undone. Products that have orders can't be deleted; archive them instead."
        confirmLabel="Delete"
        destructive
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          const ids = deleting ?? [];
          setDeleting(null);
          run(() => deleteProductsAction(ids), `${plural(ids.length)} deleted.`);
        }}
      />
    </div>
  );
}

function RowActions({
  product,
  disabled,
  onStatus,
  onDelete,
}: {
  product: Product;
  disabled: boolean;
  onStatus: (status: ProductStatus) => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-xs" aria-label={`Actions for ${product.name}`} disabled={disabled} />}
      >
        <HorizontalDotsIcon className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuItem render={<Link href={`/products/${product.id}`} />}>
          <PencilIcon className="size-4" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Change status</DropdownMenuLabel>
          {PRODUCT_STATUSES.filter((s) => s.value !== product.status).map((s) => (
            <DropdownMenuItem key={s.value} onClick={() => onStatus(s.value)}>
              {s.value === "ACTIVE" && product.status === "PENDING" ? "Approve" : s.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <TrashBinIcon className="size-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const plural = (n: number) => (n === 1 ? "1 product" : `${n} products`);
