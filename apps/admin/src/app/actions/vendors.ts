"use server";

import type { VendorSummary } from "@ecommerce/types";
import { revalidatePath } from "next/cache";
import { adminApiSend } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

// Every product belongs to a vendor. Before any vendor exists, this creates the store's
// own shop (owned by the logged-in admin) so the admin can add products.
export async function createHouseVendorAction(): Promise<{ error?: string; vendor?: VendorSummary }> {
  await requireAdmin();
  const result = await adminApiSend<VendorSummary>("POST", "/vendors/house", {});
  if (!result.ok) return { error: result.error };
  revalidatePath("/products");
  return { vendor: result.data };
}
