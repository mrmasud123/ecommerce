import { PrismaService } from '../../prisma/prisma.service.js';
import type { Seeder } from './seeder.js';

// The home page hero slides the store started with (demo photos), so the slider isn't empty.
// Only runs when asked for by name:
//   npm run db:seed --workspace=api -- banners
// Does nothing if there is already a hero slide, so slides the admin deleted don't come back.
const slides = [
  {
    eyebrow: 'Alimon Express',
    title: 'Everyday, elevated.',
    ctaLabel: 'Shop now',
    ctaUrl: '/shop',
    imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1920&q=80',
  },
  {
    eyebrow: 'Home & Kitchen',
    title: 'Cook with ease.',
    ctaLabel: 'Explore kitchen',
    ctaUrl: '/shop?category=home-kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1920&q=80',
  },
  {
    eyebrow: 'Home & Lifestyle',
    title: 'Spaces that feel new.',
    ctaLabel: 'Explore home',
    ctaUrl: '/shop?category=home-lifestyle',
    imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1920&q=80',
  },
  {
    eyebrow: 'Smart Gadgets',
    title: 'Tech, made simple.',
    ctaLabel: 'Explore gadgets',
    ctaUrl: '/shop?category=smart-gadgets',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1920&q=80',
  },
];

export const bannersSeeder: Seeder = {
  name: 'banners',
  optional: true,

  async run(app) {
    const prisma = app.get(PrismaService);
    if ((await prisma.banner.count({ where: { placement: 'HERO_SLIDER' } })) > 0) {
      console.log('  Hero slides already exist, nothing to do.');
      return;
    }
    await prisma.banner.createMany({
      data: slides.map((s, i) => ({ ...s, placement: 'HERO_SLIDER' as const, sortOrder: i + 1 })),
    });
    console.log(`  Created ${slides.length} hero slides.`);
  },
};
