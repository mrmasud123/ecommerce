import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { AdminCategory, Category } from '@ecommerce/types';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CategoryInputDto } from './category-input.dto.js';

// Categories are two levels deep: a top-level category, and sub-categories under it.

const adminInclude = {
  parent: { select: { name: true } },
  _count: { select: { products: true, children: true } },
} satisfies Prisma.CategoryInclude;
type AdminRow = Prisma.CategoryGetPayload<{ include: typeof adminInclude }>;

// "Home & Kitchen" → "home-kitchen"
function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/&/g, ' ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'category'
  );
}

// Parents first, each followed by its children; both in the admin's order.
function treeOrder<T extends { id: string; parentId: string | null; sortOrder: number; name: string }>(rows: T[]): T[] {
  const byOrder = (a: T, b: T) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name);
  const parents = rows.filter((r) => !r.parentId).sort(byOrder);
  const ids = new Set(parents.map((p) => p.id));
  const result: T[] = [];
  for (const parent of parents) {
    result.push(parent, ...rows.filter((r) => r.parentId === parent.id).sort(byOrder));
  }
  // Children whose parent isn't in the list (e.g. a hidden parent) go last
  return [...result, ...rows.filter((r) => r.parentId && !ids.has(r.parentId)).sort(byOrder)];
}

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  // Storefront and pickers: active categories whose parent (if any) is active too.
  // productCount counts products on sale; a top-level category includes its sub-categories'.
  async listPublic(): Promise<Category[]> {
    const rows = await this.prisma.category.findMany({
      where: { isActive: true, OR: [{ parentId: null }, { parent: { isActive: true } }] },
      select: {
        id: true,
        slug: true,
        name: true,
        parentId: true,
        sortOrder: true,
        description: true,
        imageUrl: true,
        icon: true,
        isFeatured: true,
        _count: { select: { products: { where: { status: 'ACTIVE' } } } },
      },
    });
    const own = (id: string) => rows.find((r) => r.id === id)?._count.products ?? 0;
    return treeOrder(rows).map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      parentId: r.parentId ?? undefined,
      description: r.description ?? undefined,
      imageUrl: r.imageUrl ?? undefined,
      icon: r.icon ?? undefined,
      isFeatured: r.isFeatured,
      productCount: own(r.id) + (r.parentId ? 0 : rows.filter((c) => c.parentId === r.id).reduce((n, c) => n + own(c.id), 0)),
    }));
  }

  async listAdmin(): Promise<AdminCategory[]> {
    const rows = await this.prisma.category.findMany({ include: adminInclude });
    return treeOrder(rows).map(toAdmin);
  }

  async findAdmin(id: string): Promise<AdminCategory> {
    const row = await this.prisma.category.findUnique({ where: { id }, include: adminInclude });
    if (!row) throw new NotFoundException('Category not found');
    return toAdmin(row);
  }

  async create(dto: CategoryInputDto, actorId: string): Promise<AdminCategory> {
    const parentId = await this.checkParent(dto.parentId ?? null, null);
    const slug = await this.checkSlug(dto.slug ?? slugify(dto.name), null, !dto.slug);
    const row = await this.prisma.$transaction(async (tx) => {
      const created = await tx.category.create({
        data: { ...fields(dto), parentId, slug, sortOrder: dto.sortOrder ?? (await nextSortOrder(tx, parentId)) },
        include: adminInclude,
      });
      await audit(tx, actorId, 'category.create', created.id, { name: created.name, parentId });
      return created;
    });
    return toAdmin(row);
  }

  async update(id: string, dto: CategoryInputDto, actorId: string): Promise<AdminCategory> {
    const existing = await this.prisma.category.findUnique({
      where: { id },
      select: { slug: true, _count: { select: { children: true } } },
    });
    if (!existing) throw new NotFoundException('Category not found');

    const parentId = await this.checkParent(dto.parentId ?? null, id);
    if (parentId && existing._count.children > 0) {
      throw new BadRequestException('This category has sub-categories, so it must stay a top-level category');
    }
    const slug = dto.slug ? await this.checkSlug(dto.slug, id, false) : existing.slug;

    const row = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.category.update({
        where: { id },
        data: { ...fields(dto), parentId, slug, ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }) },
        include: adminInclude,
      });
      await audit(tx, actorId, 'category.update', id, { name: updated.name, parentId, isActive: updated.isActive });
      return updated;
    });
    return toAdmin(row);
  }

  // Only empty categories can be deleted, so no product is ever left without one.
  async remove(id: string, actorId: string): Promise<void> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      select: { name: true, _count: { select: { products: true, children: true } } },
    });
    if (!category) throw new NotFoundException('Category not found');
    if (category._count.children > 0) {
      throw new ConflictException('Delete or move its sub-categories first');
    }
    if (category._count.products > 0) {
      const n = category._count.products;
      throw new ConflictException(`Move its ${n} product${n === 1 ? '' : 's'} to another category first, or hide the category instead`);
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.category.delete({ where: { id } });
      await audit(tx, actorId, 'category.delete', id, { name: category.name });
    });
  }

  // A parent must exist, be top-level (two levels only) and not be the category itself.
  private async checkParent(parentId: string | null, selfId: string | null): Promise<string | null> {
    if (!parentId) return null;
    if (parentId === selfId) throw new BadRequestException('A category cannot be its own parent');
    const parent = await this.prisma.category.findUnique({ where: { id: parentId }, select: { parentId: true } });
    if (!parent) throw new BadRequestException('That parent category does not exist');
    if (parent.parentId) throw new BadRequestException('Sub-categories can only go under a top-level category');
    return parentId;
  }

  // Typed slugs must be free; made-up ones get -2, -3, … when taken.
  private async checkSlug(slug: string, selfId: string | null, makeUnique: boolean): Promise<string> {
    const taken = await this.prisma.category.findMany({
      where: { slug: { startsWith: slug }, ...(selfId && { NOT: { id: selfId } }) },
      select: { slug: true },
    });
    const used = new Set(taken.map((c) => c.slug));
    if (!used.has(slug)) return slug;
    if (!makeUnique) throw new ConflictException(`The slug "${slug}" is already used by another category`);
    let n = 2;
    while (used.has(`${slug}-${n}`)) n++;
    return `${slug}-${n}`;
  }
}

function fields(dto: CategoryInputDto) {
  return {
    name: dto.name,
    description: dto.description ?? null,
    imageUrl: dto.imageUrl ?? null,
    icon: dto.icon ?? null,
    isActive: dto.isActive ?? true,
    isFeatured: dto.isFeatured ?? false,
    commissionRate: dto.commissionRate ?? null,
    metaTitle: dto.metaTitle ?? null,
    metaDescription: dto.metaDescription ?? null,
  };
}

// New categories go to the end of their level.
async function nextSortOrder(tx: Prisma.TransactionClient, parentId: string | null) {
  const last = await tx.category.aggregate({ where: { parentId }, _max: { sortOrder: true } });
  return (last._max.sortOrder ?? 0) + 1;
}

function audit(tx: Prisma.TransactionClient, actorId: string, action: string, entityId: string, changes: Prisma.InputJsonValue) {
  return tx.auditLog.create({ data: { actorId, action, entityType: 'category', entityId, changes } });
}

function toAdmin(row: AdminRow): AdminCategory {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    parentId: row.parentId ?? undefined,
    parentName: row.parent?.name,
    description: row.description ?? undefined,
    imageUrl: row.imageUrl ?? undefined,
    icon: row.icon ?? undefined,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
    isFeatured: row.isFeatured,
    commissionRate: row.commissionRate?.toNumber(),
    metaTitle: row.metaTitle ?? undefined,
    metaDescription: row.metaDescription ?? undefined,
    productCount: row._count.products,
    childCount: row._count.children,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
