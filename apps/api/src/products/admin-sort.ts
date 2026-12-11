import type { AdminProductSort } from '@ecommerce/types';
import type { Prisma } from '../generated/prisma/client.js';

// Columns the admin product table can sort by, and how each maps to the database.
// Anything else falls back to the most recently updated first.
const COLUMNS: Record<AdminProductSort, (dir: Prisma.SortOrder) => Prisma.ProductOrderByWithRelationInput> = {
  name: (dir) => ({ name: dir }),
  price: (dir) => ({ price: dir }),
  soldCount: (dir) => ({ soldCount: dir }),
  rating: (dir) => ({ rating: dir }),
  createdAt: (dir) => ({ createdAt: dir }),
  updatedAt: (dir) => ({ updatedAt: dir }),
};

export const ADMIN_PRODUCT_SORTS = Object.keys(COLUMNS) as AdminProductSort[];

export function adminProductOrderBy(sort?: string, order?: string): Prisma.ProductOrderByWithRelationInput[] {
  const dir: Prisma.SortOrder = order === 'asc' ? 'asc' : 'desc';
  const column = COLUMNS[sort as AdminProductSort];
  // id as a tie-breaker keeps the order stable across pages
  return column ? [column(dir), { id: 'asc' }] : [{ updatedAt: 'desc' }, { id: 'asc' }];
}
