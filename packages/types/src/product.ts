export type ProductStatus = 'DRAFT' | 'PENDING' | 'ACTIVE' | 'ARCHIVED';

export type Product = {
  id: string;
  name: string;
  slug: string;
  vendorId: string;
  vendorName: string;
  price: number;
  oldPrice?: number;
  stock: number;
  status: ProductStatus;
  rating: number;
  reviewCount: number;
  imageUrl?: string;
  createdAt: string; // ISO date
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
};
