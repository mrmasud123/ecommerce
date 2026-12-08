import type { AdminCategory } from "@ecommerce/types";
import type { Metadata } from "next";
import CategoryForm from "@/components/categories/category-form";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { site } from "@/config/site";
import { adminApiGet } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Add Category | ${site.name} Admin` };

// /categories/new?parentId=… starts with that parent chosen ("Add sub-category")
export default async function NewCategoryPage({ searchParams }: { searchParams: Promise<{ parentId?: string }> }) {
  await requireAdmin();
  const { parentId } = await searchParams;
  const categories = await adminApiGet<AdminCategory[]>("/admin/categories").catch(() => []);
  const parents = categories.filter((c) => !c.parentId);

  return (
    <div>
      <PageBreadcrumb pageTitle="Add Category" />
      <CategoryForm parents={parents} defaultParentId={parents.some((p) => p.id === parentId) ? parentId : undefined} />
    </div>
  );
}
