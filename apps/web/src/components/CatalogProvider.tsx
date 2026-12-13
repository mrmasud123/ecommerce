"use client";

import { createContext, useContext } from "react";
import type { Category } from "@/lib/data";

// The store's categories for client components (header menu, shop filters).
// The root layout loads them from the API once and passes them in.
const CatalogContext = createContext<Category[]>([]);

export default function CatalogProvider({ categories, children }: { categories: Category[]; children: React.ReactNode }) {
  return <CatalogContext.Provider value={categories}>{children}</CatalogContext.Provider>;
}

export function useCategories(): Category[] {
  return useContext(CatalogContext);
}
