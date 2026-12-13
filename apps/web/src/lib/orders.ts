import { cookies } from "next/headers";
import type { CustomerOrder, OrderStatus as ApiOrderStatus, PaymentMethod } from "@ecommerce/types";
import type { CategorySlug } from "@/lib/data";
import { API_URL, SESSION_COOKIE } from "@/lib/session";

// The logged-in customer's orders, for the "My Account" pages.
// Only server components may call getMyOrders (it reads the login cookie);
// client components import just the types.

export type OrderStatus = "Pending" | "Confirmed" | "Processing" | "Shipped" | "Delivered" | "Cancelled" | "Returned";

export type OrderItem = {
  slug: string;
  name: string;
  category: CategorySlug;
  image?: string;
  qty: number;
  price: number; // BDT, price at the time of the order
};

export type Order = {
  id: string; // the order number, e.g. "AE-100042"
  date: string; // e.g. "13 Dec 2026"
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  address: string;
  payment: string; // e.g. "Cash on Delivery · Paid"
  tracking?: string; // e.g. "Pathao · PT-12345"
};

const STATUS: Record<ApiOrderStatus, OrderStatus> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
};

const PAYMENT: Record<PaymentMethod, string> = {
  CASH_ON_DELIVERY: "Cash on Delivery",
  BKASH: "bKash",
  NAGAD: "Nagad",
  CARD: "Card",
  WALLET: "Wallet",
};

// Returns [] when not logged in or when the API can't be reached, so the page still shows.
export async function getMyOrders(): Promise<Order[]> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return [];

  try {
    const res = await fetch(`${API_URL}/my/orders`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const orders = (await res.json()) as CustomerOrder[];
    return orders.map(toOrder);
  } catch (err) {
    console.error("My orders: GET /my/orders failed:", err instanceof Error ? err.message : err);
    return [];
  }
}

function toOrder(o: CustomerOrder): Order {
  return {
    id: o.orderNumber,
    date: new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    status: STATUS[o.status],
    items: o.items.map((item) => ({
      slug: item.productSlug ?? "",
      name: item.name,
      category: item.categorySlug ?? "",
      image: item.imageUrl,
      qty: item.quantity,
      price: item.unitPrice,
    })),
    subtotal: o.subtotal,
    discount: o.discountTotal,
    deliveryCharge: o.deliveryCharge,
    total: o.total,
    address: o.address,
    payment: `${PAYMENT[o.paymentMethod]} · ${o.paymentStatus === "PAID" ? "Paid" : "Not paid yet"}`,
    tracking: [o.courier, o.trackingNumber].filter(Boolean).join(" · ") || undefined,
  };
}
