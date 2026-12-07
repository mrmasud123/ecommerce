"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { CreateProductInput, Product, ProductStatus } from "@ecommerce/types";
import { adminApiPost } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

// What the admin typed, sent back on an error so the form keeps it.
export type ProductFormValues = {
  vendorId: string;
  name: string;
  category: string;
  description: string;
  highlights: string;
  imageUrl: string;
  price: string;
  oldPrice: string;
  stock: string;
  status: string;
};

export type ProductFormState = {
  error?: string;
  values?: ProductFormValues;
};

export async function createProductAction(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  await requireAdmin();

  const field = (name: keyof ProductFormValues) => String(formData.get(name) ?? "").trim();
  const values: ProductFormValues = {
    vendorId: field("vendorId"),
    name: field("name"),
    category: field("category"),
    description: field("description"),
    highlights: field("highlights"),
    imageUrl: field("imageUrl"),
    price: field("price"),
    oldPrice: field("oldPrice"),
    stock: field("stock"),
    status: field("status"),
  };

  // Empty number fields would become 0 with Number(""), so check them here.
  if (values.price === "") return { error: "Enter a price", values };
  if (values.stock === "") return { error: "Enter the stock quantity", values };

  const body: CreateProductInput = {
    vendorId: values.vendorId,
    name: values.name,
    category: values.category,
    description: values.description || undefined,
    // One highlight per line
    highlights: values.highlights
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    imageUrl: values.imageUrl || undefined,
    price: Number(values.price),
    oldPrice: values.oldPrice ? Number(values.oldPrice) : undefined,
    stock: Number(values.stock),
    status: values.status as ProductStatus,
  };

  const result = await adminApiPost<Product>("/products", body);
  if (!result.ok) return { error: result.error, values };

  revalidatePath("/products");
  redirect("/products");
}
