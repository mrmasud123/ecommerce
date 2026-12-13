import { PrismaService } from '../../prisma/prisma.service.js';
import type { ProductInputDto } from '../../products/dto/product-input.dto.js';
import { ProductsService } from '../../products/products.service.js';
import { DEFAULT_STORE_NAME, ensureHouseVendor } from '../../vendors/house-vendor.js';
import { demoCategories, demoProducts, type DemoSection } from './demo/catalog.js';
import type { Seeder } from './seeder.js';

// Demo catalogue for trying the store: 6 categories and 36 products, sold by the store's own shop.
// Only runs when asked for by name, never on deploy:
//   npm run db:seed --workspace=api -- demo
// Safe to repeat: categories are matched by slug and products by name, and existing ones are left alone.

// Creation order: new arrivals last, so "newest first" puts them on top
const ORDER: DemoSection[] = ['featured', 'best-sellers', 'trending', 'special-offers', 'new-arrivals'];

// Small, stable "random" numbers, so every run gives the same demo stats
const spread = (i: number, min: number, max: number) => min + ((i * 37) % (max - min + 1));

export const demoSeeder: Seeder = {
  name: 'demo',
  optional: true,

  async run(app) {
    const prisma = app.get(PrismaService);
    const products = app.get(ProductsService);

    const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' }, orderBy: { createdAt: 'asc' } });
    if (!admin) {
      console.log('  No admin yet: run the admin seeder first. Skipped.');
      return;
    }
    const { vendor } = await ensureHouseVendor(prisma, admin.id, process.env['STORE_NAME']?.trim() || DEFAULT_STORE_NAME);

    // ─── Categories ───
    const categoryIds = new Map<string, string>();
    let createdCategories = 0;
    const lastOrder = await prisma.category.aggregate({ where: { parentId: null }, _max: { sortOrder: true } });
    let sortOrder = (lastOrder._max.sortOrder ?? -1) + 1;
    for (const c of demoCategories) {
      const existing = await prisma.category.findUnique({ where: { slug: c.slug }, select: { id: true } });
      if (existing) {
        categoryIds.set(c.slug, existing.id);
        continue;
      }
      const created = await prisma.category.create({
        data: { slug: c.slug, name: c.name, description: c.description, icon: c.icon, sortOrder: sortOrder++, isFeatured: true },
        select: { id: true },
      });
      await prisma.auditLog.create({
        data: { actorId: admin.id, action: 'category.create', entityType: 'category', entityId: created.id, changes: { name: c.name, demo: true } },
      });
      categoryIds.set(c.slug, created.id);
      createdCategories++;
    }

    // ─── Products ───
    const ordered = [...demoProducts].sort((a, b) => ORDER.indexOf(a.section) - ORDER.indexOf(b.section));
    let createdProducts = 0;
    for (const [i, p] of ordered.entries()) {
      if (await prisma.product.findFirst({ where: { name: p.name }, select: { id: true } })) continue;

      const dto = {
        vendorId: vendor.id,
        categoryId: categoryIds.get(p.category)!,
        name: p.name,
        shortDescription: p.description.split('. ')[0].replace(/\.$/, '') + '.',
        description: p.description,
        highlights: p.highlights,
        tags: [p.category.replace(/-/g, ' ')],
        status: 'ACTIVE',
        isFeatured: p.section === 'featured',
        variants: [{ optionValues: [], price: p.price, oldPrice: p.oldPrice, stock: p.stock }],
      } as ProductInputDto;
      const product = await products.create(dto, admin.id);

      // Demo popularity, so the Best Sellers and Trending rows have something to sort by
      await prisma.product.update({
        where: { id: product.id },
        data: {
          soldCount: p.section === 'best-sellers' ? spread(i, 180, 420) : spread(i, 5, 90),
          viewCount: p.section === 'trending' ? spread(i, 1200, 2400) : spread(i, 80, 600),
        },
      });
      createdProducts++;
    }

    console.log(
      `  ${createdCategories} categories and ${createdProducts} products added to "${vendor.shopName}"` +
        (createdProducts < demoProducts.length ? ` (${demoProducts.length - createdProducts} already existed)` : '') +
        '.',
    );
  },
};
