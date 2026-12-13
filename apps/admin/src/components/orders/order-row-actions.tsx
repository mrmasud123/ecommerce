"use client";

import type { AdminOrder, OrderStatus } from "@ecommerce/types";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { Link } from "@/i18n/navigation";
import { EyeIcon, HorizontalDotsIcon, PencilIcon, TrashBinIcon } from "@/icons";
import { ORDER_STATUSES } from "./order-labels";

interface OrderRowActionsProps {
  order: AdminOrder;
  disabled: boolean;
  onStatus: (status: OrderStatus) => void;
}

const label = (status: OrderStatus) => ORDER_STATUSES.find((s) => s.value === status)?.label ?? status;

// The ⋯ menu on each order row: view, edit, and the status changes allowed right now.
export default function OrderRowActions({ order, disabled, onStatus }: OrderRowActionsProps) {
  // Cancel / return go last, in red, apart from the normal next steps
  const forward = order.nextStatuses.filter((s) => s !== "CANCELLED" && s !== "RETURNED");
  const closing = order.nextStatuses.filter((s) => s === "CANCELLED" || s === "RETURNED");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-xs" aria-label={`Actions for order ${order.orderNumber}`} disabled={disabled} />}
      >
        <HorizontalDotsIcon className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuItem render={<Link href={`/orders/${order.id}`} />}>
          <EyeIcon className="size-4" />
          View details
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href={`/orders/${order.id}/edit`} />}>
          <PencilIcon className="size-4" />
          Edit order
        </DropdownMenuItem>

        {forward.length > 0 && (
          <>
            <DropdownMenuSeparator />
            {/* Base UI needs a group label to sit inside a group */}
            <DropdownMenuGroup>
              <DropdownMenuLabel>Mark as</DropdownMenuLabel>
              {forward.map((status) => (
                <DropdownMenuItem key={status} onClick={() => onStatus(status)}>
                  {label(status)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </>
        )}

        {closing.length > 0 && (
          <>
            <DropdownMenuSeparator />
            {closing.map((status) => (
              <DropdownMenuItem key={status} variant="destructive" onClick={() => onStatus(status)}>
                <TrashBinIcon className="size-4" />
                {status === "CANCELLED" ? "Cancel order" : "Mark as returned"}
              </DropdownMenuItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
