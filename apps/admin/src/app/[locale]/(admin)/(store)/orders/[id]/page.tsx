import type { Metadata } from "next";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { OrderStatusBadge } from "@/components/customers/customer-status";
import { loadOrder } from "@/components/orders/load-order";
import OrderDetail from "@/components/orders/order-detail";
import { formatDateTime } from "@/components/orders/order-labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { PencilIcon } from "@/icons";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Order | ${site.name} Admin` };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await loadOrder(id);

  return (
    <div>
      <PageBreadcrumb pageTitle="Order details" />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">Order {order.orderNumber}</h2>
        <OrderStatusBadge status={order.status} />
        {!order.userId && (
          <Badge variant="light" color="gray" size="sm">
            Guest
          </Badge>
        )}
        <span className="text-sm text-gray-500 dark:text-gray-400">Placed {formatDateTime(order.createdAt)}</span>
        <Button render={<Link href={`/orders/${order.id}/edit`} />} nativeButton={false} variant="outline" className="ms-auto">
          <PencilIcon className="size-4" />
          Edit order
        </Button>
      </div>
      <OrderDetail order={order} />
    </div>
  );
}
