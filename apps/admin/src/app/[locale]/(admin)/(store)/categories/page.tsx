import type { AdminCategory } from "@ecommerce/types";
import type { Metadata } from "next";
import CategoryTable from "@/components/categories/category-table";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { site } from "@/config/site";
import { adminApiGet } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Categories | ${site.name} Admin` };

export default async function CategoriesPage() {
  await requireAdmin();
  // Every category, hidden ones too, in tree order (parents, then their sub-categories)
  const categories = await adminApiGet<AdminCategory[]>("/admin/categories").catch(() => null);

  return (
    <div>
      <PageBreadcrumb pageTitle="Categories" />
      <CategoryTable categories={categories} />
    </div>
  );
}
