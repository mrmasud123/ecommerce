import type { Category } from '@ecommerce/types';

// The store's categories. Products save the slug.
// Keep in step with the storefront's list in apps/web/src/lib/data.ts
// (a categories table can replace both later).
export const CATEGORIES: Category[] = [
  { slug: 'home-kitchen', name: 'Home & Kitchen' },
  { slug: 'smart-gadgets', name: 'Smart Gadgets' },
  { slug: 'home-lifestyle', name: 'Home & Lifestyle' },
  { slug: 'fashion-accessories', name: 'Fashion & Accessories' },
  { slug: 'personal-care', name: 'Personal Care' },
  { slug: 'gift-utility', name: 'Gift & Utility' },
];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug);
