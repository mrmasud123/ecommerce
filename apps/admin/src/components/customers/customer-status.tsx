import type { CustomerOrderSummary, CustomerStatus } from "@ecommerce/types";
import { Badge } from "@/components/ui/badge";

type BadgeColor = "success" | "warning" | "gray" | "error" | "dark" | "primary" | "info";

// Label, badge colour and a one-line explanation for each customer status.
export const CUSTOMER_STATUSES: { value: CustomerStatus; label: string; hint: string; color: BadgeColor }[] = [
  { value: "ACTIVE", label: "Active", hint: "Can sign in and order", color: "success" },
  { value: "BLOCKED", label: "Blocked", hint: "Can't sign in", color: "error" },
];

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  const info = CUSTOMER_STATUSES.find((s) => s.value === status)!;
  return (
    <Badge variant="light" color={info.color} size="sm">
      {info.label}
    </Badge>
  );
}

const ORDER_STATUS: Record<CustomerOrderSummary["status"], { label: string; color: BadgeColor }> = {
  PENDING: { label: "Pending", color: "warning" },
  CONFIRMED: { label: "Confirmed", color: "primary" },
  PROCESSING: { label: "Processing", color: "primary" },
  SHIPPED: { label: "Shipped", color: "info" },
  DELIVERED: { label: "Delivered", color: "success" },
  CANCELLED: { label: "Cancelled", color: "gray" },
  RETURNED: { label: "Returned", color: "dark" },
};

export function OrderStatusBadge({ status }: { status: CustomerOrderSummary["status"] }) {
  const info = ORDER_STATUS[status];
  return (
    <Badge variant="light" color={info.color} size="sm">
      {info.label}
    </Badge>
  );
}
