"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProduct, type Product } from "@/lib/data";

// The shopping cart, saved in the browser (localStorage) so it survives page reloads.
// When orders move to the API, checkout sends these lines to the server.

type StoredLine = { slug: string; qty: number };
export type CartLine = { product: Product; qty: number };

type CartContextValue = {
  lines: CartLine[];
  count: number; // total number of items
  subtotal: number; // BDT
  ready: boolean; // false until the saved cart has been loaded
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "alimon-cart";
const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): StoredLine[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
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

  const lines = useMemo(
    () =>
      stored
        .map((l) => ({ product: getProduct(l.slug), qty: l.qty }))
        .filter((l): l is CartLine => Boolean(l.product)),
    [stored],
  );

  const setQty = useCallback((slug: string, qty: number) => {
    setStored((prev) => {
      const stock = getProduct(slug)?.stock ?? 0;
      const next = Math.min(Math.max(qty, 0), stock);
      if (next <= 0) return prev.filter((l) => l.slug !== slug);
      return prev.some((l) => l.slug === slug)
        ? prev.map((l) => (l.slug === slug ? { ...l, qty: next } : l))
        : [...prev, { slug, qty: next }];
    });
  }, []);

  const add = useCallback(
    (slug: string, qty = 1) => {
      setStored((prev) => {
        const current = prev.find((l) => l.slug === slug)?.qty ?? 0;
        const stock = getProduct(slug)?.stock ?? 0;
        const next = Math.min(current + qty, stock);
        if (next <= 0) return prev;
        return current
          ? prev.map((l) => (l.slug === slug ? { ...l, qty: next } : l))
          : [...prev, { slug, qty: next }];
      });
    },
    [],
  );

  const remove = useCallback((slug: string) => setStored((prev) => prev.filter((l) => l.slug !== slug)), []);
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
