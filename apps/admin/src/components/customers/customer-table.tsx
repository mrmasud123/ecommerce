"use client";

import type { AdminCustomer, CustomerStatus, CustomerStatusCounts, Paginated } from "@ecommerce/types";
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
import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { deleteCustomersAction, setCustomerStatusAction } from "@/app/actions/customers";
import ConfirmDialog from "@/components/common/confirm-dialog";
import { EmptyRow, HeaderContent, MessageBanner, Pagination, StatusTabs } from "@/components/common/data-table";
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
import { CheckCircleIcon, HorizontalDotsIcon, LockIcon, PencilIcon, PlusIcon, SearchIcon, TableIcon, TrashBinIcon } from "@/icons";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/utils";
import CustomerAvatar from "./customer-avatar";
import { CUSTOMER_STATUSES, CustomerStatusBadge } from "./customer-status";

const features = tableFeatures({ rowSelectionFeature, rowSortingFeature, columnVisibilityFeature });
const columnHelper = createColumnHelper<typeof features, AdminCustomer>();

// Columns the admin can hide, with the label shown in the "Columns" menu
const HIDEABLE: Record<string, string> = {
  phone: "Phone",
  orderCount: "Orders",
  totalSpent: "Spent",
  lastOrderAt: "Last order",
  status: "Status",
  lastLoginAt: "Last login",
  createdAt: "Joined",
};

// Header and cell padding / width per column
const COLUMN_CLASS: Record<string, string> = {
  select: "w-12 ps-5 pe-0 sm:ps-6",
  name: "min-w-72",
  phone: "min-w-36",
  orderCount: "w-24 text-end",
  totalSpent: "min-w-28 text-end",
  lastOrderAt: "min-w-28",
  status: "min-w-24",
  lastLoginAt: "min-w-28",
  createdAt: "min-w-28",
  actions: "w-14 pe-5 sm:pe-6 text-end",
};

const apply = <T,>(updater: Updater<T>, old: T): T =>
  typeof updater === "function" ? (updater as (old: T) => T)(old) : updater;

const plural = (n: number) => (n === 1 ? "1 customer" : `${n} customers`);
const dash = <span className="text-gray-300 dark:text-gray-600">—</span>;

export type CustomerTableProps = {
  data: Paginated<AdminCustomer> | null; // null: the API could not be reached
  counts: CustomerStatusCounts | null;
};

export default function CustomerTable({ data, counts }: CustomerTableProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [navigating, startNavigation] = useTransition();
  const [working, startWork] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string }>();

  // ─── URL state: filters, sorting and page live in the address bar ───
  const status = (params.get("status") ?? "") as CustomerStatus | "";
  const sort = params.get("sort") ?? "createdAt";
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
    startNavigation(() => router.push(qs ? `/customers?${qs}` : "/customers"));
  }

  // Search box: update the URL 400 ms after the admin stops typing
  const [search, setSearch] = useState(params.get("q") ?? "");
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  function onSearch(value: string) {
    setSearch(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => navigate({ q: value.trim() }), 400);
  }
  const searching = Boolean(params.get("q"));

  // ─── Table state ───
  const sorting: SortingState = [{ id: sort, desc: order === "desc" }];
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({ lastLoginAt: false });

  const items = useMemo(() => data?.items ?? [], [data]);
  // Selections from another page or filter don't count
  const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id] && items.some((c) => c.id === id));

  // ─── Actions ───
  const [deleting, setDeleting] = useState<string[] | null>(null);
  const [blocking, setBlocking] = useState<string[] | null>(null);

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

  const unblock = (ids: string[]) => run(() => setCustomerStatusAction(ids, "ACTIVE"), `${plural(ids.length)} unblocked.`);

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
          header: "Customer",
          enableHiding: false,
          cell: ({ row }) => {
            const c = row.original;
            return (
              <div className="flex items-center gap-3">
                <CustomerAvatar name={c.name} avatarUrl={c.avatarUrl} />
                <div className="min-w-0">
                  <Link
                    href={`/customers/${c.id}`}
                    className="block truncate font-medium text-gray-800 hover:text-brand-500 dark:text-white/90"
                  >
                    {c.name}
                  </Link>
                  <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
                    {c.email}
                    {!c.emailVerified && <span className="text-amber-600 dark:text-amber-400"> · unverified</span>}
                  </span>
                </div>
              </div>
            );
          },
        }),
        columnHelper.accessor("phone", {
          header: "Phone",
          enableSorting: false,
          cell: ({ getValue }) => (getValue() ? <span className="text-gray-700 dark:text-gray-300">{getValue()}</span> : dash),
        }),
        columnHelper.accessor("orderCount", {
          header: "Orders",
          cell: ({ getValue }) => <span className="text-gray-700 dark:text-gray-300">{getValue()}</span>,
        }),
        columnHelper.accessor("totalSpent", {
          header: "Spent",
          enableSorting: false,
          cell: ({ getValue }) => <span className="font-medium text-gray-800 dark:text-white/90">{formatBDT(getValue())}</span>,
        }),
        columnHelper.accessor("lastOrderAt", {
          header: "Last order",
          enableSorting: false,
          cell: ({ getValue }) => {
            const value = getValue();
            return value ? <span className="text-gray-500 dark:text-gray-400">{formatDate(value)}</span> : dash;
          },
        }),
        columnHelper.accessor("status", {
          header: "Status",
          enableSorting: false,
          cell: ({ getValue }) => <CustomerStatusBadge status={getValue()} />,
        }),
        columnHelper.accessor("lastLoginAt", {
          header: "Last login",
          cell: ({ getValue }) => {
            const value = getValue();
            return value ? (
              <span className="text-gray-500 dark:text-gray-400">{formatDate(value)}</span>
            ) : (
              <span className="text-xs text-gray-400">Never</span>
            );
          },
        }),
        columnHelper.accessor("createdAt", {
          header: "Joined",
          cell: ({ getValue }) => <span className="text-gray-500 dark:text-gray-400">{formatDate(getValue())}</span>,
        }),
        columnHelper.display({
          id: "actions",
          enableSorting: false,
          enableHiding: false,
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => (
            <RowActions
              customer={row.original}
              disabled={working}
              onBlock={() => setBlocking([row.original.id])}
              onUnblock={() => unblock([row.original.id])}
              onDelete={() => setDeleting([row.original.id])}
            />
          ),
        }),
      ]),
    // unblock / setters are stable for what the cells need
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [working],
  );

  const table = useTable({
    features,
    data: items,
    columns,
    getRowId: (row: AdminCustomer) => row.id,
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
        tabs={[{ value: "" as CustomerStatus | "", label: "All" }, ...CUSTOMER_STATUSES].map((tab) => ({
          value: tab.value,
          label: tab.label,
          count: counts?.[tab.value || "ALL"],
        }))}
        active={status}
        onChange={(value) => navigate({ status: value })}
      />

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        {/* Toolbar: search, columns, add */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:px-6 lg:flex-row lg:items-center dark:border-gray-800">
          <InputGroup className="lg:max-w-sm">
            <InputGroupAddon>
              <SearchIcon className="size-5 text-gray-400" />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search name, email or phone"
              aria-label="Search customers"
            />
          </InputGroup>
          {searching && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                navigate({ q: undefined });
              }}
              className="text-brand-500"
            >
              Clear search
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
            <Button render={<Link href="/customers/new" />} nativeButton={false}>
              <PlusIcon className="size-4" />
              Add customer
            </Button>
          </div>
        </div>

        {/* Bulk actions, when rows are selected */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 bg-brand-50/60 px-4 py-3 text-sm sm:px-6 dark:border-gray-800 dark:bg-brand-500/10">
            <span className="me-2 font-medium text-gray-800 dark:text-white/90">{selectedIds.length} selected</span>
            <Button size="xs" variant="outline" disabled={working} onClick={() => setBlocking(selectedIds)}>
              Block
            </Button>
            <Button size="xs" variant="outline" disabled={working} onClick={() => unblock(selectedIds)}>
              Unblock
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
                <EmptyRow colSpan={visibleColumnCount} title="Couldn't load customers">
                  The API didn&apos;t answer. Make sure it&apos;s running, then reload the page.
                </EmptyRow>
              ) : items.length === 0 ? (
                <EmptyRow colSpan={visibleColumnCount} title="No customers found">
                  {searching || status ? (
                    "Try another search or clear the filters."
                  ) : (
                    <>
                      Customers appear here when they sign up on the store.{" "}
                      <Link href="/customers/new" className="font-medium text-brand-500 hover:underline">
                        Add customer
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

      <ConfirmDialog
        open={blocking !== null}
        title={blocking && blocking.length > 1 ? `Block ${blocking.length} customers?` : "Block this customer?"}
        description="Blocked customers can't sign in. Their orders and details are kept, and you can unblock them at any time."
        confirmLabel="Block"
        destructive
        onClose={() => setBlocking(null)}
        onConfirm={() => {
          const ids = blocking ?? [];
          setBlocking(null);
          run(() => setCustomerStatusAction(ids, "BLOCKED"), `${plural(ids.length)} blocked.`);
        }}
      />
      <ConfirmDialog
        open={deleting !== null}
        title={deleting && deleting.length > 1 ? `Delete ${deleting.length} customers?` : "Delete this customer?"}
        description="This can't be undone: their account, addresses, cart and reviews are removed. Customers who have orders can't be deleted; block them instead."
        confirmLabel="Delete"
        destructive
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          const ids = deleting ?? [];
          setDeleting(null);
          run(() => deleteCustomersAction(ids), `${plural(ids.length)} deleted.`);
        }}
      />
    </div>
  );
}

function RowActions({
  customer,
  disabled,
  onBlock,
  onUnblock,
  onDelete,
}: {
  customer: AdminCustomer;
  disabled: boolean;
  onBlock: () => void;
  onUnblock: () => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-xs" aria-label={`Actions for ${customer.name}`} disabled={disabled} />}
      >
        <HorizontalDotsIcon className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuItem render={<Link href={`/customers/${customer.id}`} />}>
          <PencilIcon className="size-4" />
          View &amp; edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {customer.status === "BLOCKED" ? (
          <DropdownMenuItem onClick={onUnblock}>
            <CheckCircleIcon className="size-4" />
            Unblock
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onClick={onBlock}>
            <LockIcon className="size-4" />
            Block
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <TrashBinIcon className="size-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
