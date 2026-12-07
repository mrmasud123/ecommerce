"use client";

import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/data";
import { useCart } from "./CartProvider";

// Add-to-cart button for product cards. Shows "Out of Stock" when stock is 0.
export default function AddToCartButton({ product, className = "" }: { product: Product; className?: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  if (product.stock <= 0) {
    return (
      <button
        disabled
        className={`w-full cursor-not-allowed rounded-full bg-line py-2 text-[12px] font-semibold text-muted ${className}`}
      >
        Out of Stock
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        add(product.slug);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
      className={`flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-[12px] font-semibold transition ${
        added ? "bg-brand text-white" : "bg-brand-light text-brand-dark hover:bg-brand hover:text-white"
      } ${className}`}
    >
      {added ? <Check size={14} /> : <ShoppingCart size={14} />}
      {added ? "Added" : "Add to Cart"}
    </button>
  );
}
