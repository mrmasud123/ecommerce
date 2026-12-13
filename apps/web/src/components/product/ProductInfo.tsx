"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Minus, Plus, Truck, Check, ShoppingCart, Banknote, RotateCcw, Phone } from "lucide-react";
import { useCart } from "../cart/CartProvider";
import type { Product } from "@/lib/data";
import { discountPercent, formatBDT } from "@/lib/format";
import { site } from "@/lib/site";

export default function ProductInfo({ product }: { product: Product }) {
  const router = useRouter();
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const inStock = product.stock > 0;
  const discount = discountPercent(product.price, product.regularPrice);
  const category = { slug: product.category, name: product.categoryName };

  function addToCart() {
    add(product, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  function buyNow() {
    add(product, qty);
    router.push("/checkout");
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }}>
      {category && (
        <Link href={`/shop?category=${category.slug}`} className="text-xs font-semibold uppercase tracking-wide text-brand hover:underline">
          {category.name}
        </Link>
      )}
      <h1 className="mt-1 text-xl font-bold leading-snug text-ink sm:text-2xl">{product.name}</h1>

      <div className="mt-4 flex flex-wrap items-baseline gap-3">
        <span className="text-2xl font-extrabold text-ink sm:text-3xl">{formatBDT(product.price)}</span>
        {discount && (
          <>
            <span className="text-base text-muted line-through">{formatBDT(product.regularPrice!)}</span>
            <span className="rounded-full bg-sale/10 px-2.5 py-1 text-xs font-semibold text-sale">
              Save {formatBDT(product.regularPrice! - product.price)}
            </span>
          </>
        )}
      </div>

      <p className={`mt-3 text-sm font-medium ${inStock ? "text-brand" : "text-sale"}`}>
        {inStock ? (product.stock <= 5 ? `Only ${product.stock} left in stock` : "In stock") : "Out of stock"}
      </p>

      <p className="mt-4 text-sm leading-relaxed text-muted">{product.description}</p>

      {product.highlights.length > 0 && (
        <ul className="mt-4 space-y-1.5">
          {product.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2 text-sm text-ink">
              <Check size={15} className="mt-0.5 shrink-0 text-brand" />
              {h}
            </li>
          ))}
        </ul>
      )}

      {inStock ? (
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-full border border-line">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-11 w-11 items-center justify-center text-ink hover:text-brand"
            >
              <Minus size={15} />
            </button>
            <span className="w-8 text-center text-sm font-semibold text-ink" aria-live="polite">
              {qty}
            </span>
            <button
              onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
              aria-label="Increase quantity"
              className="flex h-11 w-11 items-center justify-center text-ink hover:text-brand"
            >
              <Plus size={15} />
            </button>
          </div>

          <button
            onClick={addToCart}
            className="flex h-11 min-w-[150px] flex-1 items-center justify-center gap-1.5 rounded-full bg-brand text-sm font-semibold text-white shadow-lg shadow-brand/25 transition hover:bg-brand-dark"
          >
            {added ? <Check size={16} /> : <ShoppingCart size={16} />}
            {added ? "Added to Cart" : "Add to Cart"}
          </button>

          <button
            onClick={buyNow}
            className="h-11 w-full rounded-full bg-ink text-sm font-semibold text-white transition hover:bg-black sm:w-auto sm:min-w-[140px] sm:flex-1"
          >
            Buy Now
          </button>
        </div>
      ) : (
        <div className="mt-7 rounded-2xl bg-surface p-4 text-sm text-muted">
          This product is out of stock right now. Call{" "}
          <a href={site.contact.phoneHref} className="font-semibold text-brand">
            {site.contact.phone}
          </a>{" "}
          to ask when it will be back.
        </div>
      )}

      <div className="mt-6 space-y-3 rounded-2xl border border-line bg-surface p-4 text-sm">
        <p className="flex items-start gap-2 text-ink">
          <Banknote size={16} className="mt-0.5 shrink-0 text-brand" />
          <span>
            <span className="font-medium">Cash on Delivery</span>
            <span className="text-muted"> — pay when you receive the product</span>
          </span>
        </p>
        <p className="flex items-start gap-2 text-ink">
          <Truck size={16} className="mt-0.5 shrink-0 text-brand" />
          <span>
            <span className="font-medium">Delivery</span>
            <span className="text-muted">
              {" "}— {site.delivery.insideDhaka.label}: {formatBDT(site.delivery.insideDhaka.charge)} ({site.delivery.insideDhaka.time}),{" "}
              {site.delivery.outsideDhaka.label}: {formatBDT(site.delivery.outsideDhaka.charge)} ({site.delivery.outsideDhaka.time})
            </span>
          </span>
        </p>
        <p className="flex items-start gap-2 text-ink">
          <RotateCcw size={16} className="mt-0.5 shrink-0 text-brand" />
          <span>
            <span className="font-medium">{site.returns.days}-day easy return</span>
            <span className="text-muted">
              {" "}— see our{" "}
              <Link href="/return-refund-policy" className="underline hover:text-brand">
                return policy
              </Link>
            </span>
          </span>
        </p>
        <p className="flex items-start gap-2 text-ink">
          <Phone size={16} className="mt-0.5 shrink-0 text-brand" />
          <span>
            <span className="font-medium">Order by phone</span>
            <span className="text-muted"> — {site.contact.phone}</span>
          </span>
        </p>
      </div>
    </motion.div>
  );
}
