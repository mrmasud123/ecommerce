import type { AdminCustomer, CustomerStatusCounts, Paginated } from "@ecommerce/types";
import type { Metadata } from "next";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import CustomerTable from "@/components/customers/customer-table";
import { site } from "@/config/site";
import { adminApiGet } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Customers | ${site.name} Admin` };

// The URL params the table understands, passed on to GET /api/admin/customers
const PARAMS = ["q", "status", "sort", "order", "page", "limit"] as const;

export default async function CustomersPage({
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

  // One failing request shouldn't break the other: the table shows what it got
  const [data, counts] = await Promise.all([
    adminApiGet<Paginated<AdminCustomer>>(`/admin/customers?${query}`).catch(() => null),
    adminApiGet<CustomerStatusCounts>("/admin/customers/counts").catch(() => null),
  ]);

  return (
    <div>
      <PageBreadcrumb pageTitle="Customers" />
      <CustomerTable data={data} counts={counts} />
    </div>
  );
}
