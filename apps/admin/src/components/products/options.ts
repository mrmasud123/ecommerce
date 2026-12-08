import type { AdminCategory, VendorSummary } from "@ecommerce/types";
import type { SearchOption } from "@/components/common/search-select";

// Category choices: each top-level category followed by its sub-categories, indented.
// Expects the API's order (parents, then their children).
export function categoryOptions(categories: AdminCategory[]): SearchOption[] {
  return categories.map((c) => ({
    value: c.id,
    label: c.isActive ? c.name : `${c.name} (hidden)`,
    depth: c.parentId ? 1 : 0,
  }));
}

// Vendor choices, with the status shown when the vendor isn't approved
export function vendorOptions(vendors: VendorSummary[]): SearchOption[] {
  return vendors.map((v) => ({
    value: v.id,
    label: v.shopName,
    hint: v.status === "APPROVED" ? undefined : v.status.toLowerCase(),
  }));
}
