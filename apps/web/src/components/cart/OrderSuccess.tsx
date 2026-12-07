"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatBDT } from "@/lib/format";
import { site } from "@/lib/site";

type LastOrder = { orderNo: string; name: string; phone: string; total: number; payment: string };

function readLastOrder(): string | null {
  return sessionStorage.getItem("alimon-last-order");
}

export default function OrderSuccess() {
  const raw = useSyncExternalStore(
    () => () => {},
    readLastOrder,
    () => null,
  );
  const order: LastOrder | null = raw ? JSON.parse(raw) : null;

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white p-6 text-center sm:p-10">
      <CheckCircle2 size={56} className="mx-auto text-brand" />
      <h1 className="mt-4 text-2xl font-extrabold text-ink">Thank you for your order!</h1>
      {order ? (
        <>
          <p className="mt-2 text-sm text-muted">
            Order <span className="font-semibold text-ink">#{order.orderNo}</span> has been placed.
          </p>
          <dl className="mt-6 space-y-2 rounded-xl bg-surface p-4 text-left text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Name</dt>
              <dd className="text-ink">{order.name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Phone</dt>
              <dd className="text-ink">{order.phone}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Payment</dt>
              <dd className="text-ink">{order.payment}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Amount to pay</dt>
              <dd className="font-bold text-ink">{formatBDT(order.total)}</dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="mt-2 text-sm text-muted">Your order has been placed.</p>
      )}
      <p className="mt-6 text-sm text-muted">
        Our team will call you to confirm the order. For help, call{" "}
        <a href={site.contact.phoneHref} className="font-semibold text-brand">
          {site.contact.phone}
        </a>
        .
      </p>
      {/* TODO(phase 2): remove this note once orders are saved through the API. */}
      <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
        Demo: orders are not saved to the server yet.
      </p>
      <Link href="/shop" className="mt-6 inline-block rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-dark">
        Continue Shopping
      </Link>
    </div>
  );
}
