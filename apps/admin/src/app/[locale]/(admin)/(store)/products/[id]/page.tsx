import type { AdminCategory, ProductDetail, VendorSummary } from "@ecommerce/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { categoryOptions, vendorOptions } from "@/components/products/options";
import ProductForm from "@/components/products/product-form";
import { ProductStatusBadge } from "@/components/products/product-status";
import { site } from "@/config/site";
import { adminApiGet } from "@/lib/api";
import { API_URL } from "@/lib/auth-config";
import { authHeader, requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Edit Product | ${site.name} Admin` };

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; saved?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { created, saved } = await searchParams;

  const res = await fetch(`${API_URL}/admin/products/${encodeURIComponent(id)}`, {
    headers: await authHeader(),
    cache: "no-store",
  });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Couldn't load the product (${res.status})`);
  const product = (await res.json()) as ProductDetail;

  const [categories, vendors] = await Promise.all([
    adminApiGet<AdminCategory[]>("/admin/categories").catch(() => []),
    adminApiGet<VendorSummary[]>("/vendors").catch(() => []),
  ]);

  return (
    <div>
      <PageBreadcrumb pageTitle="Edit Product" />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">{product.name}</h2>
        <ProductStatusBadge status={product.status} />
      </div>
      {(created || saved) && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-400"
        >
          {created ? "Product created. You can keep editing it here." : "Changes saved."}
        </div>
      )}
      {/* key: start the form fresh after a save brings new data (variant ids, SKUs) */}
      <ProductForm
        key={product.updatedAt}
        product={product}
        categoryOptions={categoryOptions(categories)}
        vendorOptions={vendorOptions(vendors)}
      />
    </div>
  );
}
