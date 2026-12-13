"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Truck, MapPin, CreditCard, Package, XCircle, Undo2 } from "lucide-react";
import ProductImage from "../ProductImage";
import type { Order } from "@/lib/orders";
import { formatBDT } from "@/lib/format";

const statusStyle: Record<Order["status"], string> = {
  Pending: "bg-amber-50 text-amber-600",
  Confirmed: "bg-indigo-50 text-indigo-600",
  Processing: "bg-indigo-50 text-indigo-600",
  Shipped: "bg-sky-50 text-sky-600",
  Delivered: "bg-emerald-50 text-emerald-600",
  Cancelled: "bg-rose-50 text-rose-500",
  Returned: "bg-gray-100 text-gray-600",
};

// The progress bar: which step each status has reached (0 = not shown)
const STEPS = ["Placed", "Confirmed", "Shipped", "Delivered"];
const statusStep: Record<Order["status"], number> = {
  Pending: 1,
  Confirmed: 2,
  Processing: 2,
  Shipped: 3,
  Delivered: 4,
  Cancelled: 0,
  Returned: 0,
};

export default function OrderCard({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      {/* Summary row */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full flex-col gap-3 p-5 text-left sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink/5">
            <Package size={18} className="text-ink" />
          </div>
          <div>
            <p className="font-semibold text-ink">#{order.id}</p>
            <p className="text-xs text-gray-400">
              Placed on {order.date} · {order.items.length} item{order.items.length > 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle[order.status]}`}>
            {order.status}
          </span>
          <span className="font-semibold text-ink">{formatBDT(order.total)}</span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
            <ChevronDown size={16} className="text-gray-400" />
          </motion.span>
        </div>
      </button>

      {/* Expandable detail */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-gray-100"
          >
            <div className="p-5">
              {/* Tracking progress */}
              {statusStep[order.status] > 0 ? (
                <div className="mb-6">
                  <div className="flex items-center justify-between">
                    {STEPS.map((step, i) => {
                      const stepIndex = i + 1;
                      const reached = stepIndex <= statusStep[order.status];
                      return (
                        <div key={step} className="flex flex-1 items-center">
                          <div className="flex flex-col items-center gap-1.5">
                            <div
                              className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
                                reached ? "bg-ink text-white" : "bg-gray-100 text-gray-400"
                              }`}
                            >
                              {stepIndex}
                            </div>
                            <span className={`text-[11px] font-medium ${reached ? "text-ink" : "text-gray-400"}`}>
                              {step}
                            </span>
                          </div>
                          {i < STEPS.length - 1 && (
                            <div className={`mx-2 h-[2px] flex-1 rounded-full ${stepIndex < statusStep[order.status] ? "bg-ink" : "bg-gray-100"}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {order.tracking && (
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
                      <Truck size={12} /> Tracking: <span className="font-medium text-ink">{order.tracking}</span>
                    </p>
                  )}
                </div>
              ) : order.status === "Returned" ? (
                <div className="mb-6 flex items-center gap-2 rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-600">
                  <Undo2 size={16} /> This order was returned.
                </div>
              ) : (
                <div className="mb-6 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-500">
                  <XCircle size={16} /> This order was cancelled.
                </div>
              )}

              {/* Items */}
              <div className="space-y-3">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      category={item.category}
                      className="h-14 w-14 shrink-0 rounded-lg"
                      iconSize={22}
                      sizes="56px"
                    />
                    <div className="min-w-0 flex-1">
                      {item.slug ? (
                        <Link href={`/shop/${item.slug}`} className="line-clamp-1 text-sm font-medium text-ink hover:text-brand">
                          {item.name}
                        </Link>
                      ) : (
                        <p className="line-clamp-1 text-sm font-medium text-ink">{item.name}</p>
                      )}
                      <p className="text-xs text-gray-400">
                        {formatBDT(item.price)} × {item.qty}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-ink">{formatBDT(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>

              <dl className="mt-4 space-y-1 border-t border-gray-100 pt-4 text-xs text-gray-500">
                <div className="flex justify-between">
                  <dt>Subtotal</dt>
                  <dd>{formatBDT(order.subtotal)}</dd>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between">
                    <dt>Discount</dt>
                    <dd>− {formatBDT(order.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt>Delivery</dt>
                  <dd>{formatBDT(order.deliveryCharge)}</dd>
                </div>
                <div className="flex justify-between text-sm font-semibold text-ink">
                  <dt>Total</dt>
                  <dd>{formatBDT(order.total)}</dd>
                </div>
              </dl>

              {/* Address + payment */}
              <div className="mt-5 grid gap-3 border-t border-gray-100 pt-5 sm:grid-cols-2">
                <div className="flex items-start gap-2 text-xs text-gray-500">
                  <MapPin size={13} className="mt-0.5 shrink-0 text-gray-400" />
                  {order.address}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <CreditCard size={13} className="shrink-0 text-gray-400" />
                  {order.payment}
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}