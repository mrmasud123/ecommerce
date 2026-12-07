import Link from "next/link";
import { connection } from "next/server";
import type { Category, VendorSummary } from "@ecommerce/types";
import PageHeader from "@/components/PageHeader";
import ProductForm from "@/components/ProductForm";
import { adminApiGet, apiGet } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export default async function NewProductPage() {
  await connection();
  await requireAdmin();

  let vendors: VendorSummary[] | null = null;
  let categories: Category[] = [];
  try {
    [vendors, categories] = await Promise.all([
      adminApiGet<VendorSummary[]>("/vendors"),
      apiGet<Category[]>("/categories"),
    ]);
  } catch {
    vendors = null;
  }

  return (
    <>
      <PageHeader title="Create product" subtitle="Add a product to a vendor's shop." breadcrumb="New product" />

      {!vendors ? (
        <div className="rounded-2xl border border-sale/30 bg-white p-6 text-sm text-sale">
          Could not reach the API. Start it with <code>npm run dev:api</code> from the project root.
        </div>
      ) : vendors.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-6 text-sm">
          <p className="font-semibold">No vendors yet</p>
          <p className="mt-1 text-muted">
            Every product belongs to a vendor&apos;s shop. Add a vendor first, then come back here.
          </p>
          <Link href="/products" className="mt-4 inline-block font-semibold text-brand hover:underline">
            ← Back to products
          </Link>
        </div>
      ) : (
        <ProductForm vendors={vendors} categories={categories} />
      )}
    </>
  );
}
