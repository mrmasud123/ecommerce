import type { AdminOrder, OrderStatusCounts, Paginated } from "@ecommerce/types";
import type { Metadata } from "next";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import OrderTable from "@/components/orders/order-table";
import { site } from "@/config/site";
import { adminApiGet } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Orders | ${site.name} Admin` };

// The URL params the list understands, passed on to GET /api/admin/orders
const PARAMS = ["q", "status", "page", "limit"] as const;

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const search = await searchParams;

  const query = new URLSearchParams();
  for (const key of PARAMS) {
    const value = search[key];
    if (typeof value === "string" && value) query.set(key, value);
  }
  if (!query.has("limit")) query.set("limit", "20");

  // One failing request shouldn't break the other: the list shows what it got
  const [data, counts] = await Promise.all([
    adminApiGet<Paginated<AdminOrder>>(`/admin/orders?${query}`).catch(() => null),
    adminApiGet<OrderStatusCounts>("/admin/orders/counts").catch(() => null),
  ]);

  return (
    <div>
      <PageBreadcrumb pageTitle="Orders" />
      <OrderTable data={data} counts={counts} />
    </div>
  );
}
