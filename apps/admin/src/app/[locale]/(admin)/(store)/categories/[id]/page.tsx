import type { AdminCategory } from "@ecommerce/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryForm from "@/components/categories/category-form";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { Badge } from "@/components/ui/badge";
import { site } from "@/config/site";
import { adminApiGet } from "@/lib/api";
import { API_URL } from "@/lib/auth-config";
import { authHeader, requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Edit Category | ${site.name} Admin` };

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;

  const res = await fetch(`${API_URL}/admin/categories/${encodeURIComponent(id)}`, {
    headers: await authHeader(),
    cache: "no-store",
  });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Couldn't load the category (${res.status})`);
  const category = (await res.json()) as AdminCategory;

  const categories = await adminApiGet<AdminCategory[]>("/admin/categories").catch(() => []);
  const parents = categories.filter((c) => !c.parentId);

  return (
    <div>
      <PageBreadcrumb pageTitle="Edit Category" />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">{category.name}</h2>
        <Badge variant="light" color={category.isActive ? "success" : "gray"} size="sm">
          {category.isActive ? "Visible" : "Hidden"}
        </Badge>
        {category.parentName && <span className="text-sm text-gray-500 dark:text-gray-400">in {category.parentName}</span>}
      </div>
      {/* key: start the form fresh after a save brings new data */}
      <CategoryForm key={category.updatedAt} category={category} parents={parents} />
    </div>
  );
}
