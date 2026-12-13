import type { AdminCustomerSort } from '@ecommerce/types';
import type { Prisma } from '../generated/prisma/client.js';

// Columns the admin customer table can sort by, and how each maps to the database.
// Anything else falls back to the newest customers first.
const COLUMNS: Record<AdminCustomerSort, (dir: Prisma.SortOrder) => Prisma.UserOrderByWithRelationInput> = {
  name: (dir) => ({ name: dir }),
  email: (dir) => ({ email: dir }),
  orderCount: (dir) => ({ orders: { _count: dir } }),
  // Customers who never signed in go last either way
  lastLoginAt: (dir) => ({ lastLoginAt: { sort: dir, nulls: 'last' } }),
  createdAt: (dir) => ({ createdAt: dir }),
};

export const ADMIN_CUSTOMER_SORTS = Object.keys(COLUMNS) as AdminCustomerSort[];

export function adminCustomerOrderBy(sort?: string, order?: string): Prisma.UserOrderByWithRelationInput[] {
  const dir: Prisma.SortOrder = order === 'asc' ? 'asc' : 'desc';
  const column = Object.hasOwn(COLUMNS, sort ?? '') ? COLUMNS[sort as AdminCustomerSort] : undefined;
  // id as a tie-breaker keeps the order stable across pages
  return column ? [column(dir), { id: 'asc' }] : [{ createdAt: 'desc' }, { id: 'asc' }];
}
