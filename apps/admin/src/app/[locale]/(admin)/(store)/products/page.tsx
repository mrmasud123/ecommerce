import type { AdminCategory, Paginated, Product, ProductStatusCounts, VendorSummary } from "@ecommerce/types";
import type { Metadata } from "next";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import ProductTable from "@/components/products/product-table";
import { categoryOptions, vendorOptions } from "@/components/products/options";
import { site } from "@/config/site";
import { adminApiGet } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Products | ${site.name} Admin` };

// The URL params the table understands, passed on to GET /api/admin/products
const PARAMS = ["q", "status", "categoryId", "vendorId", "sort", "order", "page", "limit"] as const;

export default async function ProductsPage({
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

  // One failing request shouldn't break the others: the table shows what it got
  const [data, counts, categories, vendors] = await Promise.all([
    adminApiGet<Paginated<Product>>(`/admin/products?${query}`).catch(() => null),
    adminApiGet<ProductStatusCounts>("/admin/products/counts").catch(() => null),
    adminApiGet<AdminCategory[]>("/admin/categories").catch(() => []),
    adminApiGet<VendorSummary[]>("/vendors").catch(() => []),
  ]);

  return (
    <div>
      <PageBreadcrumb pageTitle="Products" />
      <ProductTable
        data={data}
        counts={counts}
        categoryOptions={categoryOptions(categories)}
        vendorOptions={vendorOptions(vendors)}
      />
    </div>
  );
}
