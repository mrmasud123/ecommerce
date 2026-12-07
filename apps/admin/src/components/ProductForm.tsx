"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { Category, ProductStatus, VendorSummary } from "@ecommerce/types";
import { createProductAction, type ProductFormState } from "@/app/actions/products";

const statuses: { value: ProductStatus; label: string; hint: string }[] = [
  { value: "ACTIVE", label: "Active", hint: "Shown on the storefront" },
  { value: "PENDING", label: "Pending", hint: "Waiting for review" },
  { value: "DRAFT", label: "Draft", hint: "Not shown anywhere yet" },
  { value: "ARCHIVED", label: "Archived", hint: "Hidden, kept for records" },
];

const inputClass =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-ink";
const labelClass = "mb-1.5 block text-xs font-medium text-muted";

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export default function ProductForm({
  vendors,
  categories,
}: {
  vendors: VendorSummary[];
  categories: Category[];
}) {
  const [state, formAction, pending] = useActionState<ProductFormState, FormData>(createProductAction, {});
  const v = state.values;

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-3">
      {state.error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600 lg:col-span-3">
          {state.error}
        </p>
      )}

      {/* Main details */}
      <section className="space-y-4 rounded-2xl border border-line bg-white p-6 lg:col-span-2">
        <h2 className="font-bold">Details</h2>

        <Field id="name" label="Product name">
          <input
            id="name"
            name="name"
            required
            minLength={2}
            maxLength={200}
            placeholder="e.g. Stainless Steel Electric Kettle 1.8L"
            defaultValue={v?.name}
            className={inputClass}
          />
        </Field>

        <Field id="description" label="Description">
          <textarea
            id="description"
            name="description"
            rows={5}
            maxLength={5000}
            placeholder="What it is, what it does, who it's for."
            defaultValue={v?.description}
            className={inputClass}
          />
        </Field>

        <Field id="highlights" label="Highlights" hint="One per line, up to 10. Shown as bullet points.">
          <textarea
            id="highlights"
            name="highlights"
            rows={4}
            placeholder={"1.8 litre capacity\nAuto shut-off\n360° cordless base"}
            defaultValue={v?.highlights}
            className={inputClass}
          />
        </Field>

        <Field id="imageUrl" label="Image URL" hint="Optional. A full link to the product photo.">
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            placeholder="https://…"
            defaultValue={v?.imageUrl}
            className={inputClass}
          />
        </Field>
      </section>

      {/* Side column */}
      <div className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-line bg-white p-6">
          <h2 className="font-bold">Organisation</h2>

          <Field id="vendorId" label="Vendor">
            <select id="vendorId" name="vendorId" required defaultValue={v?.vendorId ?? ""} className={inputClass}>
              <option value="" disabled>
                Choose a vendor
              </option>
              {vendors.map((vendor) => (
                <option key={vendor.id} value={vendor.id}>
                  {vendor.shopName}
                  {vendor.status !== "APPROVED" ? ` (${vendor.status.toLowerCase()})` : ""}
                </option>
              ))}
            </select>
          </Field>

          <Field id="category" label="Category">
            <select id="category" name="category" required defaultValue={v?.category ?? ""} className={inputClass}>
              <option value="" disabled>
                Choose a category
              </option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          <Field id="status" label="Status">
            <select id="status" name="status" required defaultValue={v?.status ?? "ACTIVE"} className={inputClass}>
              {statuses.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label} — {s.hint}
                </option>
              ))}
            </select>
          </Field>
        </section>

        <section className="space-y-4 rounded-2xl border border-line bg-white p-6">
          <h2 className="font-bold">Pricing &amp; stock</h2>

          <div className="grid grid-cols-2 gap-4">
            <Field id="price" label="Price">
              <input
                id="price"
                name="price"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                required
                placeholder="0.00"
                defaultValue={v?.price}
                className={inputClass}
              />
            </Field>

            <Field id="oldPrice" label="Old price">
              <input
                id="oldPrice"
                name="oldPrice"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                placeholder="Optional"
                defaultValue={v?.oldPrice}
                className={inputClass}
              />
            </Field>
          </div>
          <p className="-mt-2 text-xs text-muted">Old price is shown struck through; it must be higher than the price.</p>

          <Field id="stock" label="Stock">
            <input
              id="stock"
              name="stock"
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              required
              placeholder="0"
              defaultValue={v?.stock}
              className={inputClass}
            />
          </Field>
        </section>

        <div className="flex gap-3">
          <Link
            href="/products"
            className="flex-1 rounded-xl border border-line bg-white py-3 text-center text-sm font-semibold transition hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="flex-1 rounded-xl bg-ink py-3 text-sm font-semibold text-white transition hover:bg-ink/90 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? "Creating…" : "Create product"}
          </button>
        </div>
      </div>
    </form>
  );
}
