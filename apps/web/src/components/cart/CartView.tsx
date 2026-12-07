"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import ProductImage from "../ProductImage";
import OrderSummary from "../OrderSummary";
import { useCart } from "./CartProvider";
import { getCategory } from "@/lib/data";
import { formatBDT } from "@/lib/format";

export default function CartView() {
  const { lines, ready, setQty, remove } = useCart();

  if (!ready) {
    return <div className="h-64 animate-pulse rounded-2xl bg-white" aria-busy="true" />;
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-4 py-16 text-center">
        <ShoppingBag size={44} className="text-gray-300" />
        <p className="mt-4 text-lg font-semibold text-ink">Your cart is empty</p>
        <p className="mt-1 text-sm text-muted">Browse our products and add something you like.</p>
        <Link href="/shop" className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
      <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
        {lines.map(({ product, qty }) => (
          <li key={product.slug} className="flex gap-3 p-3 sm:gap-4 sm:p-4">
            <Link href={`/shop/${product.slug}`} className="shrink-0 overflow-hidden rounded-xl">
              <ProductImage
                src={product.image}
                alt={product.name}
                category={product.category}
                className="h-20 w-20 sm:h-24 sm:w-24"
                iconSize={30}
                sizes="96px"
              />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] text-muted">{getCategory(product.category)?.name}</p>
                  <Link href={`/shop/${product.slug}`} className="line-clamp-2 text-sm font-semibold text-ink hover:text-brand">
                    {product.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted">{formatBDT(product.price)} each</p>
                </div>
                <button
                  onClick={() => remove(product.slug)}
                  aria-label={`Remove ${product.name}`}
                  className="shrink-0 p-1 text-muted hover:text-sale"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center rounded-full border border-line">
                  <button
                    onClick={() => setQty(product.slug, qty - 1)}
                    disabled={qty <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center text-ink hover:text-brand disabled:opacity-30"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="w-7 text-center text-sm font-semibold">{qty}</span>
                  <button
                    onClick={() => setQty(product.slug, qty + 1)}
                    disabled={qty >= product.stock}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center text-ink hover:text-brand disabled:opacity-30"
                  >
                    <Plus size={13} />
                  </button>
                </div>
                <span className="text-sm font-bold text-ink">{formatBDT(product.price * qty)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="lg:sticky lg:top-40">
        <OrderSummary />
      </div>
    </div>
  );
}
