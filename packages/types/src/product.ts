export type ProductStatus = 'DRAFT' | 'PENDING' | 'ACTIVE' | 'ARCHIVED';

export type Product = {
  id: string;
  name: string;
  slug: string;
  vendorId: string;
  vendorName: string;
  category: string; // category slug, e.g. "home-kitchen"
  description: string;
  highlights: string[];
  price: number;
  oldPrice?: number;
  stock: number;
  status: ProductStatus;
  rating: number;
  reviewCount: number;
  imageUrl?: string;
  createdAt: string; // ISO date
};

// Body of POST /api/products (admin only). The API makes the slug from the name.
export type CreateProductInput = {
  vendorId: string;
  name: string;
  category: string;
  description?: string;
  highlights?: string[];
  imageUrl?: string;
  price: number;
  oldPrice?: number;
  stock: number;
  status: ProductStatus;
};

export type Category = {
  slug: string;
  name: string;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
};
