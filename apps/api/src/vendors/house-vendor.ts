import type { PrismaService } from '../prisma/prisma.service.js';

// The store's own shop. While the store sells only its own products, every product belongs
// to this vendor; it is owned by an admin account. Safe to call again: returns the existing one.
export async function ensureHouseVendor(prisma: PrismaService, ownerId: string, shopName: string) {
  const existing = await prisma.vendor.findUnique({ where: { userId: ownerId } });
  if (existing) return { vendor: existing, created: false };

  const base =
    shopName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'store';
  const taken = await prisma.vendor.count({ where: { slug: base } });

  const vendor = await prisma.vendor.create({
    data: {
      userId: ownerId,
      shopName,
      slug: taken ? `${base}-${ownerId.slice(-6)}` : base,
      status: 'APPROVED',
      approvedAt: new Date(),
      // The store keeps all of its own sales
      commissionRate: 0,
    },
  });
  return { vendor, created: true };
}

export const DEFAULT_STORE_NAME = 'Alimon Express';
