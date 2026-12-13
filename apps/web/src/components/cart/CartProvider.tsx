"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/data";

// The shopping cart, saved in the browser (localStorage) so it survives page reloads.
// Each line keeps a copy of what the cart shows (name, price, photo, stock). When orders move
// to the API, checkout sends the slugs and quantities and the server checks prices and stock.

export type CartProduct = Pick<Product, "id" | "slug" | "name" | "category" | "categoryName" | "price" | "regularPrice" | "stock" | "image">;
type StoredLine = { product: CartProduct; qty: number };
export type CartLine = StoredLine;

type CartContextValue = {
  lines: CartLine[];
  count: number; // total number of items
  subtotal: number; // BDT
  ready: boolean; // false until the saved cart has been loaded
  add: (product: CartProduct, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "alimon-cart";
const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): StoredLine[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    // Lines saved before the catalogue came from the API had no product copy: drop them
    return Array.isArray(parsed) ? parsed.filter((l) => l?.product?.slug && l.qty > 0) : [];
  } catch {
    return [];
  }
}

export default function CartProvider({ children }: { children: React.ReactNode }) {
  const [stored, setStored] = useState<StoredLine[]>([]);
  const [ready, setReady] = useState(false);

  // Load after the first render, so server and browser render the same HTML.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load from localStorage
    setStored(readStorage());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // storage unavailable (private mode): the cart still works for this visit
    }
  }, [stored, ready]);

  const lines = stored;

  const setQty = useCallback((slug: string, qty: number) => {
    setStored((prev) =>
      prev.flatMap((l) => {
        if (l.product.slug !== slug) return [l];
        const next = Math.min(Math.max(qty, 0), l.product.stock);
        return next > 0 ? [{ ...l, qty: next }] : [];
      }),
    );
  }, []);

  const add = useCallback((product: CartProduct, qty = 1) => {
    // Keep only what the cart shows, with the latest price and stock
    const copy: CartProduct = {
      id: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      categoryName: product.categoryName,
      price: product.price,
      regularPrice: product.regularPrice,
      stock: product.stock,
      image: product.image,
    };
    setStored((prev) => {
      const current = prev.find((l) => l.product.slug === copy.slug)?.qty ?? 0;
      const next = Math.min(current + qty, copy.stock);
      if (next <= 0) return prev;
      return current
        ? prev.map((l) => (l.product.slug === copy.slug ? { product: copy, qty: next } : l))
        : [...prev, { product: copy, qty: next }];
    });
  }, []);

  const remove = useCallback((slug: string) => setStored((prev) => prev.filter((l) => l.product.slug !== slug)), []);
  const clear = useCallback(() => setStored([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((sum, l) => sum + l.product.price * l.qty, 0),
      ready,
      add,
      setQty,
      remove,
      clear,
    }),
    [lines, ready, add, setQty, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
