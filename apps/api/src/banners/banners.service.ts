import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { AdminBanner, Banner, BannerPlacement } from '@ecommerce/types';
import type { Banner as BannerRow, Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { BannerInputDto } from './banner-input.dto.js';

const byOrder = [{ sortOrder: 'asc' }, { createdAt: 'asc' }] satisfies Prisma.BannerOrderByWithRelationInput[];

@Injectable()
export class BannersService {
  constructor(private readonly prisma: PrismaService) {}

  // Storefront: banners in one placement that are switched on and inside their dates.
  async listPublic(placement: BannerPlacement): Promise<Banner[]> {
    const now = new Date();
    const rows = await this.prisma.banner.findMany({
      where: {
        placement,
        isActive: true,
        AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gt: now } }] }],
      },
      orderBy: byOrder,
    });
    return rows.map(toPublic);
  }

  async listAdmin(placement?: BannerPlacement): Promise<AdminBanner[]> {
    const rows = await this.prisma.banner.findMany({ where: placement ? { placement } : {}, orderBy: byOrder });
    return rows.map(toAdmin);
  }

  async findAdmin(id: string): Promise<AdminBanner> {
    const row = await this.prisma.banner.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Banner not found');
    return toAdmin(row);
  }

  async create(dto: BannerInputDto, actorId: string): Promise<AdminBanner> {
    const placement = dto.placement ?? 'HERO_SLIDER';
    const row = await this.prisma.$transaction(async (tx) => {
      let sortOrder = dto.sortOrder;
      if (sortOrder === undefined) {
        const last = await tx.banner.aggregate({ where: { placement }, _max: { sortOrder: true } });
        sortOrder = (last._max.sortOrder ?? 0) + 1;
      }
      const created = await tx.banner.create({ data: { ...fields(dto), placement, sortOrder } });
      await audit(tx, actorId, 'banner.create', created.id, { title: created.title, placement });
      return created;
    });
    return toAdmin(row);
  }

  async update(id: string, dto: BannerInputDto, actorId: string): Promise<AdminBanner> {
    if (!(await this.prisma.banner.findUnique({ where: { id }, select: { id: true } }))) {
      throw new NotFoundException('Banner not found');
    }
    const row = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.banner.update({
        where: { id },
        data: {
          ...fields(dto),
          ...(dto.placement && { placement: dto.placement }),
          ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
        },
      });
      await audit(tx, actorId, 'banner.update', id, { title: updated.title, isActive: updated.isActive });
      return updated;
    });
    return toAdmin(row);
  }

  async remove(id: string, actorId: string): Promise<void> {
    const banner = await this.prisma.banner.findUnique({ where: { id }, select: { title: true } });
    if (!banner) throw new NotFoundException('Banner not found');
    await this.prisma.$transaction(async (tx) => {
      await tx.banner.delete({ where: { id } });
      await audit(tx, actorId, 'banner.delete', id, { title: banner.title });
    });
  }
}

function fields(dto: BannerInputDto) {
  const startsAt = dto.startsAt ? new Date(dto.startsAt) : null;
  const endsAt = dto.endsAt ? new Date(dto.endsAt) : null;
  if (startsAt && endsAt && endsAt <= startsAt) throw new BadRequestException('The end must be after the start');
  return {
    eyebrow: dto.eyebrow ?? null,
    title: dto.title ?? null,
    subtitle: dto.subtitle ?? null,
    ctaLabel: dto.ctaLabel ?? null,
    ctaUrl: dto.ctaUrl ?? null,
    imageUrl: dto.imageUrl,
    mobileImageUrl: dto.mobileImageUrl ?? null,
    isActive: dto.isActive ?? true,
    startsAt,
    endsAt,
  };
}

function audit(tx: Prisma.TransactionClient, actorId: string, action: string, entityId: string, changes: Prisma.InputJsonValue) {
  return tx.auditLog.create({ data: { actorId, action, entityType: 'banner', entityId, changes } });
}

function toPublic(row: BannerRow): Banner {
  return {
    id: row.id,
    eyebrow: row.eyebrow ?? undefined,
    title: row.title ?? undefined,
    subtitle: row.subtitle ?? undefined,
    ctaLabel: row.ctaLabel ?? undefined,
    ctaUrl: row.ctaUrl ?? undefined,
    imageUrl: row.imageUrl,
    mobileImageUrl: row.mobileImageUrl ?? undefined,
  };
}

function toAdmin(row: BannerRow): AdminBanner {
  return {
    ...toPublic(row),
    placement: row.placement,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
    startsAt: row.startsAt?.toISOString(),
    endsAt: row.endsAt?.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
