import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Paginated, Product, ProductDetail, ProductStatus, ProductStatusCounts } from '@ecommerce/types';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { adminProductOrderBy } from './admin-sort.js';
import type { ProductInputDto, ProductStatusDto } from './dto/product-input.dto.js';
import { normalizeProductInput, type NormalizedProductInput } from './product-input.js';

// ─── What each kind of response loads ────────────────────────────────────────

const listInclude = {
  vendor: { select: { shopName: true } },
  category: { select: { slug: true, name: true } },
  variants: { select: { sku: true, stock: true, lowStockThreshold: true, isActive: true, isDefault: true } },
} satisfies Prisma.ProductInclude;

const detailInclude = {
  ...listInclude,
  images: { orderBy: { sortOrder: 'asc' } },
  specifications: { orderBy: { sortOrder: 'asc' } },
  options: { orderBy: { sortOrder: 'asc' }, include: { values: { orderBy: { sortOrder: 'asc' } } } },
  variants: {
    orderBy: { createdAt: 'asc' },
    include: {
      optionValues: { include: { optionValue: { select: { value: true, option: { select: { sortOrder: true } } } } } },
    },
  },
} satisfies Prisma.ProductInclude;

type ListRow = Prisma.ProductGetPayload<{ include: typeof listInclude }>;
type DetailRow = Prisma.ProductGetPayload<{ include: typeof detailInclude }>;
type Tx = Prisma.TransactionClient;

export type PublicListQuery = {
  page: number;
  limit: number;
  q?: string;
  category?: string; // slug
  featured?: boolean; // only products marked featured
  onSale?: boolean; // only products with an old price (a discount)
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'best-selling' | 'popular';
};

export type AdminListQuery = {
  page: number;
  limit: number;
  q?: string;
  status?: ProductStatus;
  categoryId?: string;
  vendorId?: string;
  sort?: string; // one of ADMIN_PRODUCT_SORTS; anything else means recently updated first
  order?: string; // "asc" | "desc"
};

const SORTS: Record<NonNullable<PublicListQuery['sort']>, Prisma.ProductOrderByWithRelationInput[]> = {
  newest: [{ createdAt: 'desc' }],
  'price-asc': [{ price: 'asc' }],
  'price-desc': [{ price: 'desc' }],
  rating: [{ rating: 'desc' }, { reviewCount: 'desc' }],
  'best-selling': [{ soldCount: 'desc' }],
  popular: [{ viewCount: 'desc' }, { soldCount: 'desc' }],
};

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

// "electric-kettle-1-8l" + "Red / XL" → "AE-ELECTRIC-KETTLE-1-8L-RED-XL-4F9K" (the random end keeps it unique)
function makeSku(slug: string, title: string) {
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  const parts = [slug.slice(0, 32), slugify(title).slice(0, 16)].filter(Boolean).join('-');
  return `AE-${parts.toUpperCase()}-${random}`;
}

const page = (n: number) => Math.max(1, n);
const limit = (n: number) => Math.min(Math.max(1, n), 100);

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Storefront (only ACTIVE products) ─────────────────────────────────────

  async listPublic(query: PublicListQuery): Promise<Paginated<Product>> {
    const where: Prisma.ProductWhereInput = {
      status: 'ACTIVE',
      ...(query.q && { name: { contains: query.q, mode: 'insensitive' } }),
      // A top-level category also shows its sub-categories' products
      ...(query.category && {
        category: { OR: [{ slug: query.category }, { parent: { slug: query.category } }] },
      }),
      ...(query.featured && { isFeatured: true }),
      ...(query.onSale && { oldPrice: { not: null } }),
    };
    return this.list(where, SORTS[query.sort ?? 'newest'] ?? SORTS.newest, query.page, query.limit);
  }

  async findPublic(slug: string): Promise<ProductDetail> {
    const row = await this.prisma.product.findFirst({ where: { slug, status: 'ACTIVE' }, include: detailInclude });
    if (!row) throw new NotFoundException(`Product "${slug}" not found`);
    return toDetail(row);
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  async listAdmin(query: AdminListQuery): Promise<Paginated<Product>> {
    const q = query.q?.trim();
    const and: Prisma.ProductWhereInput[] = [];
    // A top-level category also shows its sub-categories' products
    if (query.categoryId) {
      and.push({ OR: [{ categoryId: query.categoryId }, { category: { parentId: query.categoryId } }] });
    }
    if (q) {
      and.push({
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { slug: { contains: q, mode: 'insensitive' } },
          { variants: { some: { sku: { contains: q, mode: 'insensitive' } } } },
        ],
      });
    }
    const where: Prisma.ProductWhereInput = {
      ...(query.status && { status: query.status }),
      ...(query.vendorId && { vendorId: query.vendorId }),
      AND: and,
    };
    return this.list(where, adminProductOrderBy(query.sort, query.order), query.page, query.limit);
  }

  // How many products are in each status (for the status tabs of the admin table)
  async statusCounts(): Promise<ProductStatusCounts> {
    const groups = await this.prisma.product.groupBy({ by: ['status'], _count: { _all: true } });
    const counts: ProductStatusCounts = { ALL: 0, DRAFT: 0, PENDING: 0, ACTIVE: 0, REJECTED: 0, ARCHIVED: 0 };
    for (const g of groups) {
      counts[g.status] = g._count._all;
      counts.ALL += g._count._all;
    }
    return counts;
  }

  async findAdmin(id: string): Promise<ProductDetail> {
    const row = await this.prisma.product.findUnique({ where: { id }, include: detailInclude });
    if (!row) throw new NotFoundException('Product not found');
    return toDetail(row);
  }

  async create(dto: ProductInputDto, actorId: string): Promise<ProductDetail> {
    const input = await this.check(dto);
    const id = await this.saving(async (tx) => {
      const slug = await uniqueSlug(tx, dto.name);
      const product = await tx.product.create({
        data: {
          ...productFields(dto, input),
          slug,
          publishedAt: dto.status === 'ACTIVE' ? new Date() : null,
        },
        select: { id: true },
      });
      await writeChildren(tx, product.id, slug, input, new Map(), actorId);
      await audit(tx, actorId, 'product.create', product.id, { name: dto.name, status: dto.status });
      return product.id;
    });
    return this.findAdmin(id);
  }

  async update(id: string, dto: ProductInputDto, actorId: string): Promise<ProductDetail> {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      select: { slug: true, publishedAt: true, variants: { select: { id: true, stock: true } } },
    });
    if (!existing) throw new NotFoundException('Product not found');

    const input = await this.check(dto);
    const known = new Map(existing.variants.map((v) => [v.id, v.stock]));
    for (const v of input.variants) {
      if (v.id && !known.has(v.id)) throw new BadRequestException('A variant in the form does not belong to this product');
    }

    await this.saving(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          ...productFields(dto, input),
          publishedAt: existing.publishedAt ?? (dto.status === 'ACTIVE' ? new Date() : null),
        },
      });
      // Images, specifications and options are replaced as a whole; variants are matched by id
      // so their history (stock movements, order lines) stays attached.
      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productSpecification.deleteMany({ where: { productId: id } });
      await tx.productOption.deleteMany({ where: { productId: id } });
      const keep = input.variants.flatMap((v) => (v.id ? [v.id] : []));
      await tx.productVariant.deleteMany({ where: { productId: id, id: { notIn: keep } } });

      await writeChildren(tx, id, existing.slug, input, known, actorId);
      await audit(tx, actorId, 'product.update', id, { name: dto.name, status: dto.status });
    });
    return this.findAdmin(id);
  }

  async setStatus(id: string, dto: ProductStatusDto, actorId: string): Promise<ProductDetail> {
    const existing = await this.prisma.product.findUnique({ where: { id }, select: { status: true, publishedAt: true } });
    if (!existing) throw new NotFoundException('Product not found');
    if (dto.status === 'REJECTED' && !dto.rejectionReason) {
      throw new BadRequestException('Say why the product is rejected, so the vendor can fix it');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          status: dto.status,
          rejectionReason: dto.status === 'REJECTED' ? dto.rejectionReason : null,
          publishedAt: existing.publishedAt ?? (dto.status === 'ACTIVE' ? new Date() : null),
        },
      });
      await audit(tx, actorId, 'product.status', id, { from: existing.status, to: dto.status });
    });
    return this.findAdmin(id);
  }

  // Deletes a product that was never ordered. Ordered products must be archived instead,
  // so old orders and reports keep their link to it.
  async remove(id: string, actorId: string): Promise<void> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: { name: true, _count: { select: { orderItems: true } } },
    });
    if (!product) throw new NotFoundException('Product not found');
    if (product._count.orderItems > 0) {
      throw new ConflictException('This product has orders, so it can’t be deleted. Archive it instead.');
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.product.delete({ where: { id } });
      await audit(tx, actorId, 'product.delete', id, { name: product.name });
    });
  }

  // ─── Helpers ───────────────────────────────────────────────────────────────

  private async list(
    where: Prisma.ProductWhereInput,
    orderBy: Prisma.ProductOrderByWithRelationInput[],
    pageNo: number,
    pageSize: number,
  ): Promise<Paginated<Product>> {
    const p = page(pageNo);
    const l = limit(pageSize);
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({ where, include: listInclude, orderBy, skip: (p - 1) * l, take: l }),
      this.prisma.product.count({ where }),
    ]);
    return { items: rows.map(toProduct), total, page: p, limit: l };
  }

  // Everything the decorators can't check: vendor and category exist, options fit the variants.
  private async check(dto: ProductInputDto): Promise<NormalizedProductInput> {
    const [vendor, category] = await Promise.all([
      this.prisma.vendor.findUnique({ where: { id: dto.vendorId }, select: { id: true } }),
      this.prisma.category.findUnique({ where: { id: dto.categoryId }, select: { id: true } }),
    ]);
    if (!vendor) throw new BadRequestException('That vendor does not exist');
    if (!category) throw new BadRequestException('That category does not exist');
    if (dto.status === 'REJECTED' && !dto.rejectionReason) {
      throw new BadRequestException('Say why the product is rejected, so the vendor can fix it');
    }
    const input = normalizeProductInput(dto);
    if ('error' in input) throw new BadRequestException(input.error);
    return input;
  }

  // Runs a save in one transaction and turns a duplicate SKU into a readable message.
  private async saving<T>(work: (tx: Tx) => Promise<T>): Promise<T> {
    try {
      return await this.prisma.$transaction(work, { timeout: 20_000 });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('One of the SKUs is already used by another product');
      }
      throw err;
    }
  }
}

// ─── Writing ─────────────────────────────────────────────────────────────────

function productFields(dto: ProductInputDto, input: NormalizedProductInput) {
  return {
    vendorId: dto.vendorId,
    categoryId: dto.categoryId,
    name: dto.name,
    shortDescription: dto.shortDescription ?? null,
    description: dto.description ?? '',
    highlights: input.highlights,
    tags: input.tags,
    status: dto.status,
    rejectionReason: dto.status === 'REJECTED' ? dto.rejectionReason : null,
    isFeatured: dto.isFeatured ?? false,
    weightGrams: dto.weightGrams ?? null,
    metaTitle: dto.metaTitle ?? null,
    metaDescription: dto.metaDescription ?? null,
    price: input.price,
    oldPrice: input.oldPrice ?? null,
    imageUrl: input.images[0]?.url ?? null,
  };
}

// Creates images, specifications, options and variants, and logs every stock change.
// `known` maps existing variant ids to their stock before this save.
async function writeChildren(
  tx: Tx,
  productId: string,
  slug: string,
  input: NormalizedProductInput,
  known: Map<string, number>,
  actorId: string,
) {
  if (input.images.length) {
    await tx.productImage.createMany({
      data: input.images.map((img, i) => ({ productId, url: img.url, alt: img.alt, sortOrder: i })),
    });
  }
  if (input.specifications.length) {
    await tx.productSpecification.createMany({
      data: input.specifications.map((s, i) => ({ productId, label: s.label, value: s.value, sortOrder: i })),
    });
  }

  // Option value ids by position: valueIds[optionIndex].get("Red")
  const valueIds: Map<string, string>[] = [];
  for (const [i, option] of input.options.entries()) {
    const created = await tx.productOption.create({
      data: {
        productId,
        name: option.name,
        sortOrder: i,
        values: { create: option.values.map((v, j) => ({ value: v.value, swatch: v.swatch, sortOrder: j })) },
      },
      select: { values: { select: { id: true, value: true } } },
    });
    valueIds.push(new Map(created.values.map((v) => [v.value, v.id])));
  }

  for (const [i, v] of input.variants.entries()) {
    const fields = {
      title: v.title,
      price: v.price,
      oldPrice: v.oldPrice ?? null,
      stock: v.stock,
      isActive: v.isActive,
      isDefault: i === 0,
    };
    const variant = v.id
      ? await tx.productVariant.update({
          where: { id: v.id },
          data: { ...fields, ...(v.sku && { sku: v.sku }) },
          select: { id: true },
        })
      : await tx.productVariant.create({
          data: { ...fields, productId, sku: v.sku ?? makeSku(slug, v.title) },
          select: { id: true },
        });

    if (v.optionValues.length) {
      await tx.productVariantOptionValue.createMany({
        data: v.optionValues.map((value, idx) => ({ variantId: variant.id, optionValueId: valueIds[idx].get(value)! })),
      });
    }

    const before = v.id ? (known.get(v.id) ?? 0) : 0;
    if (v.stock !== before) {
      await tx.stockMovement.create({
        data: {
          variantId: variant.id,
          change: v.stock - before,
          stockAfter: v.stock,
          reason: v.stock > before ? 'RESTOCK' : 'ADJUSTMENT',
          note: v.id ? 'Edited in the admin panel' : 'Opening stock',
          createdById: actorId,
        },
      });
    }
  }
}

async function uniqueSlug(tx: Tx, name: string) {
  const base = slugify(name);
  const taken = await tx.product.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } });
  const used = new Set(taken.map((p) => p.slug));
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

function audit(tx: Tx, actorId: string, action: string, entityId: string, changes: Prisma.InputJsonValue) {
  return tx.auditLog.create({ data: { actorId, action, entityType: 'product', entityId, changes } });
}

// ─── Reading: database rows → API shapes ─────────────────────────────────────

function toProduct(row: ListRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    vendorId: row.vendorId,
    vendorName: row.vendor.shopName,
    category: row.category.slug,
    categoryName: row.category.name,
    description: row.description,
    highlights: row.highlights,
    price: row.price.toNumber(),
    oldPrice: row.oldPrice?.toNumber(),
    stock: row.variants.filter((v) => v.isActive).reduce((sum, v) => sum + v.stock, 0),
    status: row.status,
    isFeatured: row.isFeatured,
    rating: row.rating.toNumber(),
    reviewCount: row.reviewCount,
    imageUrl: row.imageUrl ?? undefined,
    variantCount: row.variants.length,
    sku: (row.variants.find((v) => v.isDefault) ?? row.variants[0])?.sku,
    soldCount: row.soldCount,
    lowStock: row.variants.some((v) => v.isActive && v.stock <= v.lowStockThreshold),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toDetail(row: DetailRow): ProductDetail {
  return {
    ...toProduct(row),
    categoryId: row.categoryId,
    shortDescription: row.shortDescription ?? undefined,
    tags: row.tags,
    weightGrams: row.weightGrams ?? undefined,
    metaTitle: row.metaTitle ?? undefined,
    metaDescription: row.metaDescription ?? undefined,
    rejectionReason: row.rejectionReason ?? undefined,
    images: row.images.map((img) => ({ id: img.id, url: img.url, alt: img.alt ?? undefined })),
    specifications: row.specifications.map((s) => ({ label: s.label, value: s.value })),
    options: row.options.map((o) => ({
      name: o.name,
      values: o.values.map((v) => ({ value: v.value, swatch: v.swatch ?? undefined })),
    })),
    variants: row.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      title: v.title,
      optionValues: v.optionValues
        .slice()
        .sort((a, b) => a.optionValue.option.sortOrder - b.optionValue.option.sortOrder)
        .map((ov) => ov.optionValue.value),
      price: v.price.toNumber(),
      oldPrice: v.oldPrice?.toNumber(),
      stock: v.stock,
      isActive: v.isActive,
    })),
    publishedAt: row.publishedAt?.toISOString(),
  };
}
