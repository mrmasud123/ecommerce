import type { AdminCategory, VendorSummary } from "@ecommerce/types";
import type { Metadata } from "next";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { categoryOptions, vendorOptions } from "@/components/products/options";
import ProductForm from "@/components/products/product-form";
import { site } from "@/config/site";
import { adminApiGet } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Add Product | ${site.name} Admin` };

export default async function NewProductPage() {
  await requireAdmin();
  const [categories, vendors] = await Promise.all([
    adminApiGet<AdminCategory[]>("/admin/categories").catch(() => []),
    adminApiGet<VendorSummary[]>("/vendors").catch(() => []),
  ]);

  return (
    <div>
      <PageBreadcrumb pageTitle="Add Product" />
      <ProductForm categoryOptions={categoryOptions(categories)} vendorOptions={vendorOptions(vendors)} />
    </div>
  );
}
