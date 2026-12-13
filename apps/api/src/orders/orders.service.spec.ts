import { deliveryCharge, nextOrderNumber } from './orders.service.js';

describe('deliveryCharge', () => {
  it('charges less inside Dhaka', () => {
    expect(deliveryCharge('Dhaka')).toBe(60);
    expect(deliveryCharge(' dhaka ')).toBe(60);
    expect(deliveryCharge('Chattogram')).toBe(120);
  });
});

describe('nextOrderNumber', () => {
  it('starts at AE-100001', () => {
    expect(nextOrderNumber(undefined)).toBe('AE-100001');
  });

  it('counts up from the last order', () => {
    expect(nextOrderNumber('AE-100041')).toBe('AE-100042');
  });

  it('starts over when the last number is not one of ours', () => {
    expect(nextOrderNumber('TEST-1')).toBe('AE-100001');
  });
});
