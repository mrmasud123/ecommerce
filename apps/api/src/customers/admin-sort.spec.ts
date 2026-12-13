import { describe, expect, it } from 'vitest';
import { adminCustomerOrderBy } from './admin-sort.js';

describe('adminCustomerOrderBy', () => {
  it('sorts by a known column in the given direction', () => {
    expect(adminCustomerOrderBy('name', 'asc')).toEqual([{ name: 'asc' }, { id: 'asc' }]);
    expect(adminCustomerOrderBy('orderCount', 'desc')).toEqual([{ orders: { _count: 'desc' } }, { id: 'asc' }]);
  });

  it('puts customers who never signed in last', () => {
    expect(adminCustomerOrderBy('lastLoginAt', 'asc')).toEqual([{ lastLoginAt: { sort: 'asc', nulls: 'last' } }, { id: 'asc' }]);
  });

  it('defaults the direction to descending', () => {
    expect(adminCustomerOrderBy('email')).toEqual([{ email: 'desc' }, { id: 'asc' }]);
  });

  it('falls back to newest first for an unknown or missing column', () => {
    expect(adminCustomerOrderBy('passwordHash', 'asc')).toEqual([{ createdAt: 'desc' }, { id: 'asc' }]);
    expect(adminCustomerOrderBy('toString')).toEqual([{ createdAt: 'desc' }, { id: 'asc' }]);
    expect(adminCustomerOrderBy()).toEqual([{ createdAt: 'desc' }, { id: 'asc' }]);
  });
});
