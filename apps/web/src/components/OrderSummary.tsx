"use client";

import Link from "next/link";
import { ArrowRight, Banknote } from "lucide-react";
import { useCart } from "./cart/CartProvider";
import { formatBDT } from "@/lib/format";
import { site } from "@/lib/site";

// Cart sidebar. The exact delivery charge is chosen at checkout from the address.
export default function OrderSummary() {
  const { subtotal, count } = useCart();
  const { insideDhaka, outsideDhaka } = site.delivery;

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="rounded-2xl border border-line bg-white p-5">
        <h2 className="mb-4 font-bold text-ink">Order Summary</h2>
        <dl className="flex flex-col gap-3 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-muted">Subtotal ({count} items)</dt>
            <dd className="font-semibold text-ink">{formatBDT(subtotal)}</dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="text-muted">Delivery</dt>
            <dd className="text-right text-xs text-muted">
              {insideDhaka.label} {formatBDT(insideDhaka.charge)}
              <br />
              {outsideDhaka.label} {formatBDT(outsideDhaka.charge)}
            </dd>
          </div>
        </dl>
        <div className="my-4 border-t border-line" />
        <div className="flex items-center justify-between">
          <span className="font-semibold text-ink">Total</span>
          <span className="text-lg font-bold text-ink">{formatBDT(subtotal)} + delivery</span>
        </div>
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-brand-light px-3 py-2 text-xs text-brand-dark">
          <Banknote size={15} className="shrink-0" /> Cash on Delivery available
        </p>
      </div>

      <Link
        href="/checkout"
        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 font-semibold text-white transition-colors hover:bg-brand-dark"
      >
        Proceed to Checkout <ArrowRight size={16} />
      </Link>
      <Link
        href="/shop"
        className="w-full rounded-full border border-line bg-white py-3.5 text-center font-medium text-ink transition-colors hover:bg-gray-50"
      >
        Continue Shopping
      </Link>
    </div>
  );
}
