import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import type { BannerInputDto } from './banner-input.dto.js';
import { BannersService } from './banners.service.js';

const row = {
  id: 'b1',
  placement: 'HERO_SLIDER',
  eyebrow: null,
  title: 'Cook with ease.',
  subtitle: null,
  ctaLabel: 'Explore',
  ctaUrl: '/shop',
  imageUrl: 'https://img.test/a.jpg',
  mobileImageUrl: null,
  sortOrder: 3,
  isActive: true,
  startsAt: null,
  endsAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
  updatedAt: new Date('2026-12-01T00:00:00Z'),
};

function setup({ maxOrder = null as number | null, existing = true } = {}) {
  const tx = {
    banner: {
      aggregate: vi.fn().mockResolvedValue({ _max: { sortOrder: maxOrder } }),
      create: vi.fn(({ data }) => Promise.resolve({ ...row, ...data })),
      update: vi.fn(({ data }) => Promise.resolve({ ...row, ...data })),
    },
    auditLog: { create: vi.fn() },
  };
  const prisma = {
    banner: {
      findMany: vi.fn().mockResolvedValue([row]),
      findUnique: vi.fn().mockResolvedValue(existing ? row : null),
    },
    $transaction: vi.fn((fn: (t: typeof tx) => unknown) => fn(tx)),
  };
  return { service: new BannersService(prisma as unknown as PrismaService), prisma, tx };
}

const input = (changes: Partial<BannerInputDto> = {}) => ({ imageUrl: 'https://img.test/a.jpg', ...changes }) as BannerInputDto;

describe('BannersService', () => {
  it('shows the store only switched-on banners inside their dates, in order', async () => {
    const { service, prisma } = setup();
    const result = await service.listPublic('HERO_SLIDER');
    const { where, orderBy } = prisma.banner.findMany.mock.calls[0][0];
    expect(where.placement).toBe('HERO_SLIDER');
    expect(where.isActive).toBe(true);
    expect(where.AND).toHaveLength(2); // started (or no start) and not ended (or no end)
    expect(orderBy[0]).toEqual({ sortOrder: 'asc' });
    // Public shape: no admin fields, empty columns left out
    expect(result).toEqual([
      { id: 'b1', eyebrow: undefined, title: 'Cook with ease.', subtitle: undefined, ctaLabel: 'Explore', ctaUrl: '/shop', imageUrl: row.imageUrl, mobileImageUrl: undefined },
    ]);
  });

  it('puts a new banner at the end of its placement', async () => {
    const { service, tx } = setup({ maxOrder: 4 });
    const created = await service.create(input(), 'admin1');
    expect(tx.banner.create.mock.calls[0][0].data).toMatchObject({ placement: 'HERO_SLIDER', sortOrder: 5, isActive: true });
    expect(created.sortOrder).toBe(5);
    expect(tx.auditLog.create).toHaveBeenCalled();
  });

  it('refuses an end that is not after the start', async () => {
    const { service } = setup();
    await expect(
      service.create(input({ startsAt: '2026-12-10T10:00:00Z', endsAt: '2026-12-10T09:00:00Z' }), 'admin1'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('clears dates and text sent empty, and keeps the order when none is given', async () => {
    const { service, tx } = setup();
    await service.update('b1', input({ startsAt: null }), 'admin1');
    const { data } = tx.banner.update.mock.calls[0][0];
    expect(data).toMatchObject({ startsAt: null, endsAt: null, title: null, ctaUrl: null });
    expect(data).not.toHaveProperty('sortOrder');
  });

  it('answers 404 for a banner that does not exist', async () => {
    const { service } = setup({ existing: false });
    await expect(service.update('nope', input(), 'admin1')).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.remove('nope', 'admin1')).rejects.toBeInstanceOf(NotFoundException);
  });
});
