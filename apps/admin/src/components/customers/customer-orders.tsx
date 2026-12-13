import type { CustomerOrderSummary } from "@ecommerce/types";
import { FormCard } from "@/components/common/form-card";
import { formatBDT, formatDate } from "@/lib/format";
import { OrderStatusBadge } from "./customer-status";

interface CustomerOrdersProps {
  orders: CustomerOrderSummary[];
  orderCount: number;
}

// The customer's latest orders (read-only)
export default function CustomerOrders({ orders, orderCount }: CustomerOrdersProps) {
  return (
    <FormCard
      title="Recent orders"
      subtitle={orderCount > orders.length ? `The latest ${orders.length} of ${orderCount} orders.` : undefined}
    >
      {orders.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">This customer hasn&apos;t ordered yet.</p>
      ) : (
        <div className="-mx-6 -my-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/60 dark:border-gray-800 dark:bg-white/2">
              <tr className="text-xs font-medium tracking-wide text-gray-500 uppercase dark:text-gray-400">
                <th className="px-6 py-3 text-start">Order</th>
                <th className="px-4 py-3 text-start">Date</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Items</th>
                <th className="px-6 py-3 text-end">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-6 py-3 font-medium text-gray-800 dark:text-white/90">{o.orderNumber}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3">
                    <OrderStatusBadge status={o.status} />
                  </td>
                  <td className="px-4 py-3 text-end text-gray-700 dark:text-gray-300">{o.itemCount}</td>
                  <td className="px-6 py-3 text-end font-medium text-gray-800 dark:text-white/90">
                    {formatBDT(o.grandTotal)}
                    {o.paymentStatus !== "PAID" && (
                      <span className="block text-xs font-normal text-gray-400">{o.paymentStatus.toLowerCase().replace("_", " ")}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </FormCard>
  );
}
