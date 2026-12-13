import type { AdminOrderDetail } from "@ecommerce/types";
import { notFound } from "next/navigation";
import { API_URL } from "@/lib/auth-config";
import { authHeader } from "@/lib/session";

// Loads one order for the order and edit pages (server only). Unknown id: the 404 page.
export async function loadOrder(id: string): Promise<AdminOrderDetail> {
  const res = await fetch(`${API_URL}/admin/orders/${encodeURIComponent(id)}`, {
    headers: await authHeader(),
    cache: "no-store",
  });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Couldn't load the order (${res.status})`);
  return (await res.json()) as AdminOrderDetail;
}
