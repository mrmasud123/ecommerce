import { describe, expect, it } from 'vitest';
import { adminProductOrderBy } from './admin-sort.js';

describe('adminProductOrderBy', () => {
  it('sorts by a known column in the given direction', () => {
    expect(adminProductOrderBy('price', 'asc')).toEqual([{ price: 'asc' }, { id: 'asc' }]);
    expect(adminProductOrderBy('soldCount', 'desc')).toEqual([{ soldCount: 'desc' }, { id: 'asc' }]);
  });

  it('defaults the direction to descending', () => {
    expect(adminProductOrderBy('name')).toEqual([{ name: 'desc' }, { id: 'asc' }]);
  });

  it('falls back to recently updated for an unknown or missing column', () => {
    expect(adminProductOrderBy('passwordHash', 'asc')).toEqual([{ updatedAt: 'desc' }, { id: 'asc' }]);
    expect(adminProductOrderBy()).toEqual([{ updatedAt: 'desc' }, { id: 'asc' }]);
  });
});
