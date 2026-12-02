import { Injectable, NotFoundException } from '@nestjs/common';
import type { Paginated, Product } from '@ecommerce/types';

// Temporary in-memory data. Replace with a database (Prisma + PostgreSQL) later.
const products: Product[] = [
  {
    id: 'p-1',
    name: 'VitaLife Omega-3 Softgels Heart Support',
    slug: 'vitalife-omega-3-softgels',
    vendorId: 'v-1',
    vendorName: 'GreenLeaf Pharmacy',
    price: 27.49,
    oldPrice: 39.99,
    stock: 120,
    status: 'ACTIVE',
    rating: 4.6,
    reviewCount: 312,
    createdAt: '2026-11-20T10:00:00.000Z',
  },
  {
    id: 'p-2',
    name: 'Digital BP Monitor Machine',
    slug: 'digital-bp-monitor-machine',
    vendorId: 'v-2',
    vendorName: 'CareFirst Store',
    price: 45.99,
    oldPrice: 59.99,
    stock: 0,
    status: 'ACTIVE',
    rating: 4.3,
    reviewCount: 88,
    createdAt: '2026-11-22T10:00:00.000Z',
  },
  {
    id: 'p-3',
    name: 'Probiotic Digestive Gummies',
    slug: 'probiotic-digestive-gummies',
    vendorId: 'v-1',
    vendorName: 'GreenLeaf Pharmacy',
    price: 18.5,
    stock: 40,
    status: 'PENDING',
    rating: 0,
    reviewCount: 0,
    createdAt: '2026-11-28T10:00:00.000Z',
  },
];

@Injectable()
export class ProductsService {
  findAll(page = 1, limit = 12): Paginated<Product> {
    const start = (page - 1) * limit;
    return {
      items: products.slice(start, start + limit),
      total: products.length,
      page,
      limit,
    };
  }

  findOne(slug: string): Product {
    const product = products.find((p) => p.slug === slug);
    if (!product) throw new NotFoundException(`Product "${slug}" not found`);
    return product;
  }
}
