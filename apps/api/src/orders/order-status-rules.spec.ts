import { canChangeStatus, nextStatuses } from './order-status-rules.js';

describe('order status rules', () => {
  it('moves forward, and can be cancelled before shipping', () => {
    expect(nextStatuses('PENDING')).toEqual(['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']);
    expect(nextStatuses('PROCESSING')).toEqual(['SHIPPED', 'DELIVERED', 'CANCELLED']);
  });

  it('can only be returned once shipped', () => {
    expect(nextStatuses('SHIPPED')).toEqual(['DELIVERED', 'RETURNED']);
    expect(nextStatuses('DELIVERED')).toEqual(['RETURNED']);
    expect(canChangeStatus('SHIPPED', 'CANCELLED')).toBe(false);
  });

  it('never goes back, and cancelled / returned are final', () => {
    expect(canChangeStatus('SHIPPED', 'PENDING')).toBe(false);
    expect(nextStatuses('CANCELLED')).toEqual([]);
    expect(nextStatuses('RETURNED')).toEqual([]);
  });
});
