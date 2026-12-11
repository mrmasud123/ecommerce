"use server";

import type { ProductDetail, ProductInput, ProductStatus } from "@ecommerce/types";
import { revalidatePath } from "next/cache";
import { adminApiSend } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export type ActionResult = { error?: string };
export type SaveProductResult = { error: string } | { id: string };

// Create (id = null) or update a product. Returns the product's id, or the API's message.
export async function saveProductAction(id: string | null, input: ProductInput): Promise<SaveProductResult> {
  await requireAdmin();
  const result = id
    ? await adminApiSend<ProductDetail>("PATCH", `/admin/products/${id}`, input)
    : await adminApiSend<ProductDetail>("POST", "/admin/products", input);
  if (!result.ok) return { error: result.error };
  revalidatePath("/products");
  return { id: result.data.id };
}

// Approve, reject, archive… one product or several. Stops at the first failure.
export async function setProductStatusAction(
  ids: string[],
  status: ProductStatus,
  rejectionReason?: string,
): Promise<ActionResult> {
  await requireAdmin();
  for (const id of ids) {
    const result = await adminApiSend("PATCH", `/admin/products/${id}/status`, { status, rejectionReason });
    if (!result.ok) {
      revalidatePath("/products");
      return { error: ids.length > 1 ? `Stopped: ${result.error}` : result.error };
    }
  }
  revalidatePath("/products");
  return {};
}

// Delete one product or several. The API refuses products that have orders (archive those).
export async function deleteProductsAction(ids: string[]): Promise<ActionResult> {
  await requireAdmin();
  const failed: string[] = [];
  for (const id of ids) {
    const result = await adminApiSend("DELETE", `/admin/products/${id}`);
    if (!result.ok) failed.push(result.error);
  }
  revalidatePath("/products");
  if (failed.length === 0) return {};
  return {
    error:
      ids.length === 1
        ? failed[0]
        : `${ids.length - failed.length} deleted, ${failed.length} not: ${failed[0]}`,
  };
}
