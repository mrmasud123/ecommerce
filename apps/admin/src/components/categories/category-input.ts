import type { AdminCategory, CategoryInput } from "@ecommerce/types";

// A category as the API's input, with some fields changed (for show / hide / feature)
export function categoryToInput(c: AdminCategory, changes: Partial<CategoryInput> = {}): CategoryInput {
  return {
    name: c.name,
    slug: c.slug,
    parentId: c.parentId ?? null,
    description: c.description,
    imageUrl: c.imageUrl,
    icon: c.icon,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    isFeatured: c.isFeatured,
    commissionRate: c.commissionRate ?? null,
    metaTitle: c.metaTitle,
    metaDescription: c.metaDescription,
    ...changes,
  };
}

// "Home & Kitchen" → "home-kitchen" (the API does the same when the slug is left empty)
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
