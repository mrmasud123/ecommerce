import Link from "next/link";
import { Plus } from "lucide-react";
import { connection } from "next/server";
import type { Paginated, Product, ProductStatus } from "@ecommerce/types";
import PageHeader from "@/components/PageHeader";
import { apiGet } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

const statusStyle: Record<ProductStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-600",
  PENDING: "bg-amber-50 text-amber-600",
  DRAFT: "bg-gray-100 text-gray-500",
  ARCHIVED: "bg-rose-50 text-rose-500",
};

export default async function ProductsPage() {
  // Always load fresh data from the API on each request (never at build time).
  await connection();
  await requireAdmin();

  let data: Paginated<Product> | null = null;
  try {
    data = await apiGet<Paginated<Product>>("/products");
  } catch {
    data = null;
  }

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="All products from every vendor."
        action={
          <Link
            href="/products/newproduct"
            className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/90 active:scale-[0.99]"
          >
            <Plus size={16} aria-hidden />
            Create product
          </Link>
        }
      />



      {!data ? (
        <div className="rounded-2xl border border-sale/30 bg-white p-6 text-sm text-sale">
          Could not reach the API. Start it with <code>npm run dev:api</code> from the project root.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">Vendor</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Stock</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="px-5 py-3 font-medium">{p.name}</td>
                  <td className="px-5 py-3 text-muted">{p.vendorName}</td>
                  <td className="px-5 py-3">${p.price.toFixed(2)}</td>
                  <td className={`px-5 py-3 ${p.stock === 0 ? "text-sale" : ""}`}>{p.stock}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle[p.status]}`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-line px-5 py-3 text-xs text-muted">
            {data.total} products
          </p>
        </div>
      )}
    </>
  );
}
