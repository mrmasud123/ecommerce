import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Paginated, Product } from '@ecommerce/types';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateProductDto } from './dto/create-product.dto.js';

<<<<<<< HEAD
// Temporary in-memory data. Replace with a products table in PostgreSQL later.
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
=======
const withVendor = { vendor: { select: { shopName: true } } } satisfies Prisma.ProductInclude;
type ProductRow = Prisma.ProductGetPayload<{ include: typeof withVendor }>;

// "Stainless Steel Kettle 1.8L" → "stainless-steel-kettle-1-8l"
function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'product'
  );
}
>>>>>>> main

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(page = 1, limit = 12): Promise<Paginated<Product>> {
    page = Math.max(1, page);
    limit = Math.min(Math.max(1, limit), 100);
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        include: withVendor,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.product.count(),
    ]);
    return { items: rows.map(toProduct), total, page, limit };
  }

  async findOne(slug: string): Promise<Product> {
    const row = await this.prisma.product.findUnique({ where: { slug }, include: withVendor });
    if (!row) throw new NotFoundException(`Product "${slug}" not found`);
    return toProduct(row);
  }

  async create(dto: CreateProductDto): Promise<Product> {
    const vendor = await this.prisma.vendor.findUnique({ where: { id: dto.vendorId }, select: { id: true } });
    if (!vendor) throw new BadRequestException('That vendor does not exist');

    if (dto.oldPrice !== undefined && dto.oldPrice <= dto.price) {
      throw new BadRequestException('Old price must be higher than the price, or left empty');
    }

    const row = await this.prisma.product.create({
      data: {
        vendorId: dto.vendorId,
        name: dto.name,
        slug: await this.uniqueSlug(dto.name),
        category: dto.category,
        description: dto.description ?? '',
        highlights: (dto.highlights ?? []).map((h) => h.trim()).filter(Boolean),
        imageUrl: dto.imageUrl,
        price: dto.price,
        oldPrice: dto.oldPrice,
        stock: dto.stock,
        status: dto.status,
      },
      include: withVendor,
    });
    return toProduct(row);
  }

  // The name's slug, or the slug with -2, -3, … if another product already has it.
  private async uniqueSlug(name: string) {
    const base = slugify(name);
    const taken = await this.prisma.product.findMany({
      where: { slug: { startsWith: base } },
      select: { slug: true },
    });
    const used = new Set(taken.map((p) => p.slug));
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    return slug;
  }
}

// Database row → the shape clients get (Decimals become numbers, dates become ISO strings).
function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    vendorId: row.vendorId,
    vendorName: row.vendor.shopName,
    category: row.category,
    description: row.description,
    highlights: row.highlights,
    price: row.price.toNumber(),
    oldPrice: row.oldPrice?.toNumber(),
    stock: row.stock,
    status: row.status,
    rating: row.rating.toNumber(),
    reviewCount: row.reviewCount,
    imageUrl: row.imageUrl ?? undefined,
    createdAt: row.createdAt.toISOString(),
  };
}
