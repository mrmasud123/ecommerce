"use client";

import type { AdminOrder, OrderStatus, OrderStatusCounts, Paginated } from "@ecommerce/types";
import { useSearchParams } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { setOrderStatusAction } from "@/app/actions/orders";
import ConfirmDialog from "@/components/common/confirm-dialog";
import { EmptyRow, MessageBanner, Pagination, StatusTabs } from "@/components/common/data-table";
import { OrderStatusBadge } from "@/components/customers/customer-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Link, useRouter } from "@/i18n/navigation";
import { SearchIcon } from "@/icons";
import { formatBDT } from "@/lib/format";
import { cn } from "@/utils";
import { formatDateTime, ORDER_STATUSES, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "./order-labels";
import OrderRowActions from "./order-row-actions";

const COLUMN_COUNT = 8;
const statusLabel = (status: OrderStatus) => ORDER_STATUSES.find((s) => s.value === status)?.label ?? status;

interface OrderTableProps {
  data: Paginated<AdminOrder> | null; // null: the API could not be reached
  counts: OrderStatusCounts | null;
}

// Every order, newest first. The status tab, search and page live in the address bar,
// and the server page loads the matching orders from the API.
export default function OrderTable({ data, counts }: OrderTableProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [loading, startLoading] = useTransition();
  const [working, startWork] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string }>();
  // Cancel / return wait here for the admin to confirm
  const [closing, setClosing] = useState<{ order: AdminOrder; status: OrderStatus } | null>(null);

  const status = (params.get("status") ?? "") as OrderStatus | "";
  const orders = data?.items ?? [];

  // Change some URL params; any filter change goes back to page 1
  function navigate(changes: Record<string, string | number | undefined>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === undefined || value === "") next.delete(key);
      else next.set(key, String(value));
    }
    if (!("page" in changes)) next.delete("page");
    const qs = next.toString();
    startLoading(() => router.push(qs ? `/orders?${qs}` : "/orders"));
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

  // Status change from a row's ⋯ menu. The server action refreshes the list afterwards.
  function changeStatus(order: AdminOrder, status: OrderStatus) {
    if (status === "CANCELLED" || status === "RETURNED") return setClosing({ order, status });
    save(order, status);
  }

  function save(order: AdminOrder, status: OrderStatus) {
    setMessage(undefined);
    startWork(async () => {
      const result = await setOrderStatusAction(order.id, { status });
      setMessage(
        result.error
          ? { type: "error", text: result.error }
          : { type: "success", text: `Order ${order.orderNumber} is now ${statusLabel(status).toLowerCase()}.` },
      );
    });
  }

  return (
    <div className="space-y-5">
      <StatusTabs
        tabs={[{ value: "" as OrderStatus | "", label: "All" }, ...ORDER_STATUSES].map((tab) => ({
          value: tab.value,
          label: tab.label,
          count: counts?.[tab.value || "ALL"],
        }))}
        active={status}
        onChange={(value) => navigate({ status: value })}
      />

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:px-6 dark:border-gray-800">
          <InputGroup className="sm:max-w-sm">
            <InputGroupAddon>
              <SearchIcon className="size-5 text-gray-400" />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search order number, name or phone"
              aria-label="Search orders"
            />
          </InputGroup>
          {searching && (
            <Button
              variant="ghost"
              size="sm"
              className="text-brand-500"
              onClick={() => {
                setSearch("");
                navigate({ q: undefined });
              }}
            >
              Clear search
            </Button>
          )}
        </div>

        <MessageBanner message={message} />

        {/* The list */}
        <div className={cn("overflow-x-auto transition-opacity", (loading || working) && "pointer-events-none opacity-60")}>
          <table className="min-w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/60 dark:border-gray-800 dark:bg-white/2">
              <tr className="text-xs font-medium tracking-wide text-gray-500 uppercase dark:text-gray-400">
                <th className="h-11 px-4 py-3 text-start sm:ps-6">Order</th>
                <th className="px-4 py-3 text-start">Customer</th>
                <th className="px-4 py-3 text-start">District</th>
                <th className="px-4 py-3 text-end">Items</th>
                <th className="px-4 py-3 text-end">Total</th>
                <th className="px-4 py-3 text-start">Payment</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="w-14 px-4 py-3 text-end sm:pe-6">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {!data ? (
                <EmptyRow colSpan={COLUMN_COUNT} title="Couldn't load orders">
                  The API didn&apos;t answer. Make sure it&apos;s running, then reload the page.
                </EmptyRow>
              ) : orders.length === 0 ? (
                <EmptyRow colSpan={COLUMN_COUNT} title="No orders found">
                  {searching || status ? "Try another search or clear the filters." : "Orders appear here as soon as customers check out."}
                </EmptyRow>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-gray-50/70 dark:hover:bg-white/2">
                    <td className="px-4 py-3 sm:ps-6">
                      <Link href={`/orders/${order.id}`} className="font-medium text-gray-800 hover:text-brand-500 dark:text-white/90">
                        {order.orderNumber}
                      </Link>
                      <span className="block text-xs text-gray-500 dark:text-gray-400">{formatDateTime(order.createdAt)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-800 dark:text-white/90">{order.customerName}</span>
                        {!order.userId && (
                          <Badge variant="light" color="gray" size="sm">
                            Guest
                          </Badge>
                        )}
                      </div>
                      <span className="block text-xs text-gray-500 dark:text-gray-400">{order.customerPhone}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{order.district}</td>
                    <td className="px-4 py-3 text-end text-gray-700 dark:text-gray-300">{order.itemCount}</td>
                    <td className="px-4 py-3 text-end font-medium text-gray-800 dark:text-white/90">{formatBDT(order.grandTotal)}</td>
                    <td className="px-4 py-3">
                      <span className="block text-gray-700 dark:text-gray-300">{PAYMENT_METHOD_LABEL[order.paymentMethod]}</span>
                      <span className="block text-xs text-gray-500 dark:text-gray-400">{PAYMENT_STATUS_LABEL[order.paymentStatus]}</span>
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-end sm:pe-6">
                      <OrderRowActions order={order} disabled={working} onStatus={(status) => changeStatus(order, status)} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={data?.page ?? 1}
          limit={data?.limit ?? 20}
          total={data?.total ?? 0}
          onPage={(n) => navigate({ page: n })}
          onLimit={(n) => navigate({ limit: n })}
        />
      </div>

      <ConfirmDialog
        open={closing !== null}
        title={
          closing?.status === "CANCELLED"
            ? `Cancel order ${closing.order.orderNumber}?`
            : `Mark order ${closing?.order.orderNumber} as returned?`
        }
        description="Its items go back in stock, and the order is closed. This can't be undone."
        confirmLabel={closing?.status === "CANCELLED" ? "Cancel order" : "Mark as returned"}
        destructive
        onClose={() => setClosing(null)}
        onConfirm={() => {
          if (closing) save(closing.order, closing.status);
          setClosing(null);
        }}
      />
    </div>
  );
}
