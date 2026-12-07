import type { CategorySlug } from "@/lib/data";

export type OrderStatus = "Processing" | "Shipped" | "Delivered" | "Cancelled";

export type OrderItem = {
  slug: string;
  name: string;
  category: CategorySlug;
  image?: string;
  qty: number;
  price: number; // BDT, price at the time of the order
};

export type Order = {
  id: string; // e.g. "AE-10042"
  date: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  address: string;
  payment: string; // e.g. "Cash on Delivery"
  tracking?: string;
};

// Customer orders come from the API once the order system is connected (next phase).
// Until then the account pages show their empty state instead of sample orders.
export const orders: Order[] = [];
