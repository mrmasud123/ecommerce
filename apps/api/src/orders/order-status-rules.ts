import type { OrderStatus } from '@ecommerce/types';

// How an order's status may change:
//   Pending → Confirmed → Processing → Shipped → Delivered   (forward only; steps can be skipped)
//   Cancelled: any time before it ships
//   Returned:  after it has shipped or been delivered
//   Cancelled and Returned are final.
const FLOW: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export function nextStatuses(current: OrderStatus): OrderStatus[] {
  if (current === 'CANCELLED' || current === 'RETURNED') return [];
  const forward = FLOW.slice(FLOW.indexOf(current) + 1);
  const shipped = current === 'SHIPPED' || current === 'DELIVERED';
  return [...forward, shipped ? 'RETURNED' : 'CANCELLED'];
}

export function canChangeStatus(from: OrderStatus, to: OrderStatus) {
  return nextStatuses(from).includes(to);
}

// Cancelled and returned orders put their items back in stock
export function givesStockBack(to: OrderStatus) {
  return to === 'CANCELLED' || to === 'RETURNED';
}
