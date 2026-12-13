// Orders placed from the store's checkout. Login is optional: guests order with their phone number.

// Body of POST /api/orders
export type PlaceOrderInput = {
  name: string;
  phone: string; // Bangladeshi mobile number, e.g. 01712345678
  email?: string;
  division: string;
  district: string;
  area?: string; // area / thana
  address: string; // house, road, area
  note?: string;
  paymentMethod: 'CASH_ON_DELIVERY'; // the only one for now
  items: { slug: string; qty: number }[];
};

// What POST /api/orders answers with
export type PlacedOrder = {
  orderNumber: string; // e.g. AE-100042
  name: string;
  phone: string;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: string; // shown to the customer, e.g. "Cash on Delivery"
};

// One of the logged-in customer's own orders (GET /api/my/orders)
export type CustomerOrder = {
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  items: {
    productSlug?: string; // empty when the product has since been deleted
    categorySlug?: string;
    name: string;
    imageUrl?: string;
    quantity: number;
    unitPrice: number;
  }[];
  subtotal: number;
  discountTotal: number;
  deliveryCharge: number;
  total: number;
  address: string; // one line: address, area, district
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  courier?: string;
  trackingNumber?: string;
};

// ─── Admin panel ─────────────────────────────────────────────────────────────

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RETURNED';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'PARTIALLY_REFUNDED' | 'REFUNDED' | 'FAILED';
export type PaymentMethod = 'CASH_ON_DELIVERY' | 'BKASH' | 'NAGAD' | 'CARD' | 'WALLET';

// One row of the admin orders list (GET /api/admin/orders)
export type AdminOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  userId?: string; // empty for a guest order
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  grandTotal: number;
  itemCount: number; // total quantity
  district: string;
  nextStatuses: OrderStatus[]; // what the status can be changed to now
  createdAt: string;
};

// How many orders are in each status, for the tabs above the list (GET /api/admin/orders/counts)
export type OrderStatusCounts = Record<OrderStatus | 'ALL', number>;

// Everything about one order (GET /api/admin/orders/:id)
export type AdminOrderDetail = AdminOrder & {
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  shipping: {
    name: string;
    phone: string;
    address: string;
    area: string;
    district: string;
    division?: string;
  };
  customerNote?: string;
  adminNote?: string;
  items: {
    id: string;
    productId?: string;
    productName: string;
    variantTitle: string;
    sku: string;
    imageUrl?: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    vendorName: string;
  }[];
  history: { status: string; note?: string; changedBy?: string; createdAt: string }[];
  courier?: string; // e.g. Pathao, Steadfast, RedX
  trackingNumber?: string;
  cancelReason?: string;
  updatedAt: string;
};

// Body of PATCH /api/admin/orders/:id/status
export type OrderStatusInput = {
  status: OrderStatus;
  note?: string; // saved in the order's history (and as the reason when cancelling)
};

// Body of PATCH /api/admin/orders/:id: the details an admin can correct after checkout.
// The items can't be changed here.
export type OrderUpdateInput = {
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  shippingName: string;
  shippingPhone: string;
  address: string;
  area: string;
  district: string;
  division?: string | null;
  shippingTotal: number; // delivery charge; the total is worked out again
  paymentStatus: PaymentStatus;
  courier?: string | null;
  trackingNumber?: string | null;
  adminNote?: string | null;
};
