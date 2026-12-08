import type { ProductStatus } from "@ecommerce/types";
import { Badge } from "@/components/ui/badge";

// Label, badge colour and a one-line explanation for each product status.
export const PRODUCT_STATUSES: {
  value: ProductStatus;
  label: string;
  hint: string;
  color: "success" | "warning" | "gray" | "error" | "dark";
}[] = [
  { value: "ACTIVE", label: "Active", hint: "Shown on the storefront", color: "success" },
  { value: "PENDING", label: "Pending", hint: "Waiting for review", color: "warning" },
  { value: "DRAFT", label: "Draft", hint: "Not shown anywhere yet", color: "gray" },
  { value: "REJECTED", label: "Rejected", hint: "Sent back to the vendor", color: "error" },
  { value: "ARCHIVED", label: "Archived", hint: "Hidden, kept for old orders", color: "dark" },
];

export const statusInfo = (status: ProductStatus) => PRODUCT_STATUSES.find((s) => s.value === status)!;

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  const info = statusInfo(status);
  return (
    <Badge variant="light" color={info.color} size="sm">
      {info.label}
    </Badge>
  );
}
