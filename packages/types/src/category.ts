// Categories are two levels deep: top-level categories, and sub-categories under them.

// A category in a list or picker (GET /api/categories).
export type Category = {
  id: string;
  slug: string;
  name: string;
  parentId?: string; // set on sub-categories
  // Sent by GET /api/categories for the storefront's category tiles and menus
  description?: string;
  imageUrl?: string;
  icon?: string; // lucide icon name, used when there is no image
  isFeatured?: boolean;
  productCount?: number; // products on sale; a top-level category includes its sub-categories'
};

// Everything about a category, for the admin panel (GET /api/admin/categories).
export type AdminCategory = Category & {
  parentName?: string;
  description?: string;
  imageUrl?: string;
  icon?: string; // lucide icon name, used when there is no image
  sortOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  commissionRate?: number; // percent; overrides the vendor's rate for products here
  metaTitle?: string;
  metaDescription?: string;
  productCount: number; // products directly in this category
  childCount: number;
  createdAt: string;
  updatedAt: string;
};

// Body of POST /api/admin/categories and PATCH /api/admin/categories/:id.
export type CategoryInput = {
  name: string;
  slug?: string; // made from the name when empty
  parentId?: string | null; // a top-level category, or null/empty for a top-level one
  description?: string;
  imageUrl?: string;
  icon?: string;
  sortOrder?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  commissionRate?: number | null;
  metaTitle?: string;
  metaDescription?: string;
};
