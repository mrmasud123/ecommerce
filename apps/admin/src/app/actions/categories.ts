"use server";

import type { AdminCategory, CategoryInput } from "@ecommerce/types";
import { revalidatePath } from "next/cache";
import { adminApiSend } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export type ActionResult = { error?: string };
export type SaveCategoryResult = { error: string } | { id: string };

// Create (id = null) or update a category. Returns its id, or the API's message.
export async function saveCategoryAction(id: string | null, input: CategoryInput): Promise<SaveCategoryResult> {
  await requireAdmin();
  const result = id
    ? await adminApiSend<AdminCategory>("PATCH", `/admin/categories/${id}`, input)
    : await adminApiSend<AdminCategory>("POST", "/admin/categories", input);
  if (!result.ok) return { error: result.error };
  revalidatePath("/categories");
  return { id: result.data.id };
}

// Save several categories at once (show / hide / feature from the table).
// The API takes the whole category, so the table sends each one's full input.
export async function updateCategoriesAction(updates: { id: string; input: CategoryInput }[]): Promise<ActionResult> {
  await requireAdmin();
  for (const { id, input } of updates) {
    const result = await adminApiSend("PATCH", `/admin/categories/${id}`, input);
    if (!result.ok) {
      revalidatePath("/categories");
      return { error: updates.length > 1 ? `Stopped: ${result.error}` : result.error };
    }
  }
  revalidatePath("/categories");
  return {};
}

// Delete categories. The API refuses ones that still have products or sub-categories.
// ids: sub-categories first, so a parent selected with its children can go too.
export async function deleteCategoriesAction(ids: string[]): Promise<ActionResult> {
  await requireAdmin();
  const failed: string[] = [];
  for (const id of ids) {
    const result = await adminApiSend("DELETE", `/admin/categories/${id}`);
    if (!result.ok) failed.push(result.error);
  }
  revalidatePath("/categories");
  if (failed.length === 0) return {};
  return {
    error: ids.length === 1 ? failed[0] : `${ids.length - failed.length} deleted, ${failed.length} not: ${failed[0]}`,
  };
}
