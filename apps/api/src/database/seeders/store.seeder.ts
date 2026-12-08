import { PrismaService } from '../../prisma/prisma.service.js';
import { DEFAULT_STORE_NAME, ensureHouseVendor } from '../../vendors/house-vendor.js';
import type { Seeder } from './seeder.js';

// Creates the store's own shop (the "house" vendor) so products can be added right away.
// Owned by the first admin. Does nothing if any vendor already exists.
// The name comes from STORE_NAME, or "Alimon Express".
export const storeSeeder: Seeder = {
  name: 'store',

  async run(app) {
    const prisma = app.get(PrismaService);
    if ((await prisma.vendor.count()) > 0) {
      console.log('  A vendor already exists, nothing to do.');
      return;
    }
    const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' }, orderBy: { createdAt: 'asc' } });
    if (!admin) {
      console.log('  No admin yet: run the admin seeder first. Skipped.');
      return;
    }
    const { vendor } = await ensureHouseVendor(prisma, admin.id, process.env['STORE_NAME']?.trim() || DEFAULT_STORE_NAME);
    console.log(`  Created the store shop "${vendor.shopName}", owned by ${admin.email}.`);
  },
};
