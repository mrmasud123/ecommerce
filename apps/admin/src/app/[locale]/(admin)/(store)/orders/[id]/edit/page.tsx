import type { Metadata } from "next";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { OrderStatusBadge } from "@/components/customers/customer-status";
import { loadOrder } from "@/components/orders/load-order";
import OrderEditForm from "@/components/orders/order-edit-form";
import { site } from "@/config/site";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Edit Order | ${site.name} Admin` };

export default async function EditOrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await loadOrder(id);

  return (
    <div>
      <PageBreadcrumb pageTitle="Edit order" />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">Order {order.orderNumber}</h2>
        <OrderStatusBadge status={order.status} />
      </div>
      {/* key: start the form fresh when the order changes */}
      <OrderEditForm key={order.updatedAt} order={order} />
    </div>
  );
}
