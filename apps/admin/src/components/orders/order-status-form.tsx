"use client";

import type { AdminOrderDetail, OrderStatus } from "@ecommerce/types";
import { useState, useTransition } from "react";
import { setOrderStatusAction } from "@/app/actions/orders";
import ConfirmDialog from "@/components/common/confirm-dialog";
import { FormCard, Labeled } from "@/components/common/form-card";
import SearchSelect from "@/components/common/search-select";
import { OrderStatusBadge } from "@/components/customers/customer-status";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { withToast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";
import { ORDER_STATUSES } from "./order-labels";

const statusLabel = (status: OrderStatus) => ORDER_STATUSES.find((s) => s.value === status)?.label ?? status;

// A short explanation under the picker, so the admin knows what happens
const STATUS_HINT: Partial<Record<OrderStatus, string>> = {
  CANCELLED: "The items go back in stock. This can't be undone.",
  RETURNED: "The items go back in stock. This can't be undone.",
  DELIVERED: "A Cash on Delivery order is marked as paid.",
};

// Change the order's status. The choices are the ones the API allows from the current status.
export default function OrderStatusForm({ order }: { order: AdminOrderDetail }) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const [status, setStatus] = useState<OrderStatus | "">(order.nextStatuses[0] ?? "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  // Cancelled and returned orders are final
  if (order.nextStatuses.length === 0) {
    return (
      <FormCard title="Status">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <OrderStatusBadge status={order.status} />
          This order is closed, so its status can&apos;t change.
        </div>
        {order.cancelReason && <p className="text-sm text-gray-600 dark:text-gray-400">Reason: {order.cancelReason}</p>}
      </FormCard>
    );
  }

  const final = status === "CANCELLED" || status === "RETURNED";

  function save() {
    if (!status) return;
    setConfirming(false);
    setError("");
    startSaving(async () => {
      const result = await withToast(setOrderStatusAction(order.id, { status, note: note.trim() || undefined }), {
        loading: "Updating status…",
        success: `Order ${order.orderNumber} is now ${statusLabel(status).toLowerCase()}`,
        error: "Couldn't update the status",
      });
      if (result.error) return setError(result.error);
      setNote("");
      router.refresh();
    });
  }

  return (
    <FormCard title="Status" subtitle={`Now: ${statusLabel(order.status)}`}>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </p>
      )}
      <Labeled label="Change to" htmlFor="status" hint={status ? STATUS_HINT[status] : undefined}>
        <SearchSelect
          id="status"
          options={order.nextStatuses.map((s) => ({ value: s, label: statusLabel(s) }))}
          value={status}
          onChange={(value) => setStatus(value as OrderStatus)}
        />
      </Labeled>
      <Labeled
        label={final ? "Reason (optional)" : "Note (optional)"}
        htmlFor="statusNote"
        hint="Saved in the order's history."
      >
        <Textarea id="statusNote" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
      </Labeled>
      <Button
        type="button"
        className="w-full"
        disabled={!status || saving}
        variant={final ? "outline" : "default"}
        onClick={() => (final ? setConfirming(true) : save())}
      >
        {saving ? "Updating…" : status ? `Mark as ${statusLabel(status).toLowerCase()}` : "Update status"}
      </Button>

      <ConfirmDialog
        open={confirming}
        title={`Mark order ${order.orderNumber} as ${status ? statusLabel(status).toLowerCase() : ""}?`}
        description="Its items go back in stock, and the order is closed. This can't be undone."
        confirmLabel={status === "CANCELLED" ? "Cancel order" : "Mark as returned"}
        destructive
        onClose={() => setConfirming(false)}
        onConfirm={save}
      />
    </FormCard>
  );
}
