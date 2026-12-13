"use server";

import type { AdminOrderDetail, OrderStatusInput, OrderUpdateInput } from "@ecommerce/types";
import { revalidatePath } from "next/cache";
import { adminApiSend } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export type ActionResult = { error?: string };

// Move an order to a new status. The API checks the change is allowed.
export async function setOrderStatusAction(id: string, input: OrderStatusInput): Promise<ActionResult> {
  await requireAdmin();
  const result = await adminApiSend<AdminOrderDetail>("PATCH", `/admin/orders/${id}/status`, input);
  if (!result.ok) return { error: result.error };
  revalidatePath("/orders");
  revalidatePath(`/orders/${id}`);
  return {};
}

// Save the order's editable details (contact, address, delivery charge, payment, courier, note).
export async function updateOrderAction(id: string, input: OrderUpdateInput): Promise<ActionResult> {
  await requireAdmin();
  const result = await adminApiSend<AdminOrderDetail>("PATCH", `/admin/orders/${id}`, input);
  if (!result.ok) return { error: result.error };
  revalidatePath("/orders");
  revalidatePath(`/orders/${id}`);
  return {};
}
