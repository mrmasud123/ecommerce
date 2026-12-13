"use server";

import type { AdminBanner, BannerInput } from "@ecommerce/types";
import { revalidatePath } from "next/cache";
import { adminApiSend } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export type ActionResult = { error?: string };
export type SaveBannerResult = { error: string } | { id: string };

// Create (id = null) or update a banner. Returns its id, or the API's message.
export async function saveBannerAction(id: string | null, input: BannerInput): Promise<SaveBannerResult> {
  await requireAdmin();
  const result = id
    ? await adminApiSend<AdminBanner>("PATCH", `/admin/banners/${id}`, input)
    : await adminApiSend<AdminBanner>("POST", "/admin/banners", input);
  if (!result.ok) return { error: result.error };
  revalidatePath("/banners");
  return { id: result.data.id };
}

// Save several banners at once (show / hide, reorder from the list).
// The API takes the whole banner, so the list sends each one's full input.
export async function updateBannersAction(updates: { id: string; input: BannerInput }[]): Promise<ActionResult> {
  await requireAdmin();
  for (const { id, input } of updates) {
    const result = await adminApiSend("PATCH", `/admin/banners/${id}`, input);
    if (!result.ok) {
      revalidatePath("/banners");
      return { error: result.error };
    }
  }
  revalidatePath("/banners");
  return {};
}

export async function deleteBannerAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  const result = await adminApiSend("DELETE", `/admin/banners/${id}`);
  revalidatePath("/banners");
  return result.ok ? {} : { error: result.error };
}
