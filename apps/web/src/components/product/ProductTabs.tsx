"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import type { Product } from "@/lib/data";
import { formatBDT } from "@/lib/format";
import { site } from "@/lib/site";

const tabs = ["Description", "Delivery & Returns"] as const;
type Tab = (typeof tabs)[number];

const panel = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3, ease: "easeOut" },
} as const;

export default function ProductTabs({ product }: { product: Product }) {
  const [active, setActive] = useState<Tab>("Description");
  const { insideDhaka, outsideDhaka } = site.delivery;

  return (
    <div>
      <div className="relative flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {tabs.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={active === t}
            onClick={() => setActive(t)}
            className={`relative whitespace-nowrap px-4 py-3 text-sm font-semibold transition-colors sm:px-6 ${
              active === t ? "text-brand" : "text-muted hover:text-ink"
            }`}
          >
            {t}
            {active === t && (
              <motion.span
                layoutId="tab-underline"
                className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-brand sm:inset-x-5"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
          </button>
        ))}
      </div>

      <div className="relative py-7">
        <AnimatePresence mode="wait">
          {active === "Description" ? (
            <motion.div key="description" {...panel} className="max-w-3xl space-y-4">
              <p className="text-sm leading-relaxed text-muted">{product.description}</p>
              {product.highlights.length > 0 && (
                <ul className="space-y-2 pl-1">
                  {product.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-sm text-ink">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          ) : (
            <motion.div key="delivery" {...panel} className="max-w-3xl space-y-5 text-sm text-muted">
              <div className="overflow-hidden rounded-xl border border-line">
                <table className="w-full text-sm">
                  <thead className="bg-surface text-left text-ink">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Area</th>
                      <th className="px-4 py-3 font-semibold">Charge</th>
                      <th className="px-4 py-3 font-semibold">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[insideDhaka, outsideDhaka].map((z) => (
                      <tr key={z.label} className="border-t border-line">
                        <td className="px-4 py-3 text-ink">{z.label}</td>
                        <td className="px-4 py-3">{formatBDT(z.charge)}</td>
                        <td className="px-4 py-3">{z.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                Pay with Cash on Delivery when the product reaches you. Please check the product in front of the
                delivery person.
              </p>
              <p>
                If the product is damaged, faulty or not what you ordered, tell us within {site.returns.days} days of
                delivery and we will replace it or refund you. Read the full{" "}
                <Link href="/return-refund-policy" className="font-medium text-brand hover:underline">
                  Return &amp; Refund Policy
                </Link>{" "}
                and{" "}
                <Link href="/delivery-policy" className="font-medium text-brand hover:underline">
                  Delivery Policy
                </Link>
                .
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
