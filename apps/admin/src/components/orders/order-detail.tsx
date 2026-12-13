import type { AdminOrderDetail } from "@ecommerce/types";
import { DetailStat, FormCard } from "@/components/common/form-card";
import { Link } from "@/i18n/navigation";
import { BoxIcon } from "@/icons";
import { formatBDT } from "@/lib/format";
import { formatDateTime, ORDER_STATUSES, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "./order-labels";
import OrderStatusForm from "./order-status-form";

// One order: items, totals and history on the left; status change, customer, delivery and payment on the right.
// Contact, address, charges and courier are edited on the "Edit order" page.
export default function OrderDetail({ order }: { order: AdminOrderDetail }) {
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      {/* ── Main column ── */}
      <div className="space-y-6 xl:col-span-2">
        <FormCard title="Items" subtitle={`${order.itemCount} item${order.itemCount === 1 ? "" : "s"}`}>
          <ul className="-my-2 divide-y divide-gray-100 dark:divide-gray-800">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-3">
                <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-white/5">
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt="" className="size-full object-cover" />
                  ) : (
                    <BoxIcon className="size-6 text-gray-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  {item.productId ? (
                    <Link
                      href={`/products/${item.productId}`}
                      className="block truncate font-medium text-gray-800 hover:text-brand-500 dark:text-white/90"
                    >
                      {item.productName}
                    </Link>
                  ) : (
                    <span className="block truncate font-medium text-gray-800 dark:text-white/90">{item.productName}</span>
                  )}
                  <span className="block text-xs text-gray-500 dark:text-gray-400">
                    {[item.variantTitle, `SKU ${item.sku}`, item.vendorName].filter(Boolean).join(" · ")}
                  </span>
                </div>
                <div className="text-end text-sm">
                  <span className="block text-gray-500 dark:text-gray-400">
                    {item.quantity} × {formatBDT(item.unitPrice)}
                  </span>
                  <span className="block font-medium text-gray-800 dark:text-white/90">{formatBDT(item.lineTotal)}</span>
                </div>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 border-t border-gray-100 pt-4 text-sm dark:border-gray-800">
            <TotalRow label="Subtotal" value={formatBDT(order.subtotal)} />
            {order.discountTotal > 0 && <TotalRow label="Discount" value={`− ${formatBDT(order.discountTotal)}`} />}
            <TotalRow label="Delivery" value={formatBDT(order.shippingTotal)} />
            <div className="flex justify-between border-t border-gray-100 pt-2 text-base font-semibold text-gray-800 dark:border-gray-800 dark:text-white/90">
              <dt>Total</dt>
              <dd>{formatBDT(order.grandTotal)}</dd>
            </div>
          </dl>
        </FormCard>

        {order.adminNote && (
          <FormCard title="Admin note">
            <p className="text-sm whitespace-pre-line text-gray-700 dark:text-gray-300">{order.adminNote}</p>
          </FormCard>
        )}

        {order.customerNote && (
          <FormCard title="Note from the customer">
            <p className="text-sm whitespace-pre-line text-gray-700 dark:text-gray-300">{order.customerNote}</p>
          </FormCard>
        )}

        <FormCard title="History">
          <ol className="space-y-4">
            {order.history.map((h, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-500" />
                <div>
                  <p className="font-medium text-gray-800 dark:text-white/90">
                    {ORDER_STATUSES.find((s) => s.value === h.status)?.label ?? h.status}
                    {h.note && <span className="font-normal text-gray-500 dark:text-gray-400"> — {h.note}</span>}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDateTime(h.createdAt)}
                    {h.changedBy && ` · by ${h.changedBy}`}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </FormCard>
      </div>

      {/* ── Side column ── */}
      <div className="space-y-6">
        {/* key: a fresh form (and choices) after each status change */}
        <OrderStatusForm key={order.updatedAt} order={order} />

        <FormCard title="Customer">
          <dl className="grid gap-3 text-sm">
            <DetailStat label="Name" value={order.customerName} />
            <DetailStat label="Phone" value={<a href={`tel:${order.customerPhone}`}>{order.customerPhone}</a>} />
            {order.customerEmail && <DetailStat label="Email" value={order.customerEmail} />}
            <DetailStat
              label="Account"
              value={
                order.userId ? (
                  <Link href={`/customers/${order.userId}`} className="text-brand-500 hover:underline">
                    View customer
                  </Link>
                ) : (
                  "Guest (no account)"
                )
              }
            />
          </dl>
        </FormCard>

        <FormCard title="Delivery address">
          <address className="space-y-0.5 text-sm text-gray-700 not-italic dark:text-gray-300">
            <p className="font-medium text-gray-800 dark:text-white/90">{order.shipping.name}</p>
            <p>{order.shipping.phone}</p>
            <p>{order.shipping.address}</p>
            <p>{[order.shipping.area, order.shipping.district, order.shipping.division].filter(Boolean).join(", ")}</p>
          </address>
        </FormCard>

        <FormCard title="Payment">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <DetailStat label="Method" value={PAYMENT_METHOD_LABEL[order.paymentMethod]} />
            <DetailStat label="Status" value={PAYMENT_STATUS_LABEL[order.paymentStatus]} />
          </dl>
        </FormCard>

        {(order.courier || order.trackingNumber) && (
          <FormCard title="Courier">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <DetailStat label="Courier" value={order.courier ?? "—"} />
              <DetailStat label="Tracking" value={order.trackingNumber ?? "—"} />
            </dl>
          </FormCard>
        )}
      </div>
    </div>
  );
}

function TotalRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-gray-600 dark:text-gray-400">
      <dt>{label}</dt>
      <dd className="text-gray-800 dark:text-white/90">{value}</dd>
    </div>
  );
}
