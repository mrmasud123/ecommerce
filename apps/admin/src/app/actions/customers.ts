"use server";

import type { AdminCustomerDetail, CustomerInput, CustomerStatus } from "@ecommerce/types";
import { revalidatePath } from "next/cache";
import { adminApiSend } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export type ActionResult = { error?: string };
export type SaveCustomerResult = { error: string } | { id: string };

// Create (id = null) or update a customer. Returns their id, or the API's message.
export async function saveCustomerAction(id: string | null, input: CustomerInput): Promise<SaveCustomerResult> {
  await requireAdmin();
  const result = id
    ? await adminApiSend<AdminCustomerDetail>("PATCH", `/admin/customers/${id}`, input)
    : await adminApiSend<AdminCustomerDetail>("POST", "/admin/customers", input);
  if (!result.ok) return { error: result.error };
  revalidatePath("/customers");
  return { id: result.data.id };
}

// Block or unblock one customer or several. Stops at the first failure.
export async function setCustomerStatusAction(ids: string[], status: CustomerStatus): Promise<ActionResult> {
  await requireAdmin();
  for (const id of ids) {
    const result = await adminApiSend("PATCH", `/admin/customers/${id}/status`, { status });
    if (!result.ok) {
      revalidatePath("/customers");
      return { error: ids.length > 1 ? `Stopped: ${result.error}` : result.error };
    }
  }
  revalidatePath("/customers");
  return {};
}

// Delete customers. The API refuses ones who have orders (block those instead).
export async function deleteCustomersAction(ids: string[]): Promise<ActionResult> {
  await requireAdmin();
  const failed: string[] = [];
  for (const id of ids) {
    const result = await adminApiSend("DELETE", `/admin/customers/${id}`);
    if (!result.ok) failed.push(result.error);
  }
  revalidatePath("/customers");
  if (failed.length === 0) return {};
  return {
    error: ids.length === 1 ? failed[0] : `${ids.length - failed.length} deleted, ${failed.length} not: ${failed[0]}`,
  };
}
