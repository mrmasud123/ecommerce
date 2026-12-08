export type ProductStatus = 'DRAFT' | 'PENDING' | 'ACTIVE' | 'REJECTED' | 'ARCHIVED';

// A product in a list (storefront grid, admin table).
export type Product = {
  id: string;
  name: string;
  slug: string;
  vendorId: string;
  vendorName: string;
  category: string; // category slug, e.g. "home-kitchen"
  categoryName: string;
  description: string;
  highlights: string[];
  price: number; // lowest variant price
  oldPrice?: number;
  stock: number; // total across the product's variants
  status: ProductStatus;
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  imageUrl?: string;
  variantCount: number;
  // SKU of the default variant (the only one for a product without options)
  sku?: string;
  soldCount: number;
  // An active variant is at or below its low-stock threshold
  lowStock: boolean;
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
};

export type ProductImage = { id: string; url: string; alt?: string };
export type ProductSpecification = { label: string; value: string };
export type ProductOption = { name: string; values: { value: string; swatch?: string }[] };

export type ProductVariant = {
  id: string;
  sku: string;
  title: string; // "Red / XL"; empty for a product without options
  // One value per option, in the same order as the product's options
  optionValues: string[];
  price: number;
  oldPrice?: number;
  stock: number;
  isActive: boolean;
};

// Everything about one product: the product page and the admin edit form.
export type ProductDetail = Product & {
  categoryId: string;
  shortDescription?: string;
  tags: string[];
  weightGrams?: number;
  metaTitle?: string;
  metaDescription?: string;
  rejectionReason?: string;
  images: ProductImage[];
  specifications: ProductSpecification[];
  options: ProductOption[];
  variants: ProductVariant[];
  publishedAt?: string;
};

// Body of POST /api/admin/products and PATCH /api/admin/products/:id.
// The API makes the slug from the name and the listing price from the variants.
export type ProductInput = {
  vendorId: string;
  categoryId: string;
  name: string;
  shortDescription?: string;
  description?: string;
  highlights?: string[];
  tags?: string[];
  status: ProductStatus;
  rejectionReason?: string;
  isFeatured?: boolean;
  weightGrams?: number;
  metaTitle?: string;
  metaDescription?: string;
  // The first image is the main photo
  images?: { url: string; alt?: string }[];
  specifications?: ProductSpecification[];
  // Up to 3, e.g. Color and Size. Leave empty for a product with one version.
  options?: ProductOption[];
  // At least one. Without options: exactly one, with optionValues [].
  variants: {
    id?: string; // set when editing an existing variant
    sku?: string; // made automatically when empty
    optionValues: string[];
    price: number;
    oldPrice?: number;
    stock: number;
    isActive?: boolean;
  }[];
};

// Columns GET /api/admin/products can sort by (?sort=…&order=asc|desc)
export type AdminProductSort = "name" | "price" | "soldCount" | "rating" | "createdAt" | "updatedAt";

// GET /api/admin/products/counts: how many products are in each status, and in all
export type ProductStatusCounts = Record<ProductStatus | "ALL", number>;

export type ProductStatusInput = { status: ProductStatus; rejectionReason?: string };

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
};
