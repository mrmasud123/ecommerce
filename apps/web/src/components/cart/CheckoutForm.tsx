"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, ShoppingBag, Lock } from "lucide-react";
import ProductImage from "../ProductImage";
import { useCart } from "./CartProvider";
import { divisions, divisionNames } from "@/lib/bd-locations";
import { formatBDT, isValidBdPhone } from "@/lib/format";
import { site, type DeliveryZone } from "@/lib/site";

type Errors = Partial<Record<"name" | "phone" | "division" | "district" | "address", string>>;

const inputClass =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-brand aria-[invalid=true]:border-sale";

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-sale">{error}</span>}
    </label>
  );
}

export default function CheckoutForm() {
  const router = useRouter();
  const { lines, subtotal, ready, clear } = useCart();
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const zone: DeliveryZone = district === "Dhaka" ? "insideDhaka" : "outsideDhaka";
  const deliveryCharge = district ? site.delivery[zone].charge : 0;
  const total = subtotal + deliveryCharge;

  if (!ready) return <div className="h-96 animate-pulse rounded-2xl bg-white" aria-busy="true" />;

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-4 py-16 text-center">
        <ShoppingBag size={44} className="text-gray-300" />
        <p className="mt-4 text-lg font-semibold text-ink">Your cart is empty</p>
        <Link href="/shop" className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
          Start Shopping
        </Link>
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();

    const next: Errors = {};
    if (get("name").length < 2) next.name = "Please enter your full name.";
    if (!isValidBdPhone(get("phone").replace(/[\s-]/g, ""))) next.phone = "Enter a valid mobile number, e.g. 01712345678.";
    if (!division) next.division = "Select your division.";
    if (!district) next.district = "Select your district.";
    if (get("address").length < 5) next.address = "Enter your full address (house, road, area).";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    // TODO(phase 2): send the order to the API (POST /api/orders) and use the order number it returns.
    setSubmitting(true);
    const orderNo = `AE${Date.now().toString().slice(-8)}`;
    sessionStorage.setItem(
      "alimon-last-order",
      JSON.stringify({ orderNo, name: get("name"), phone: get("phone"), total, payment: "Cash on Delivery" }),
    );
    clear();
    router.push("/order-success");
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={(e) => {
        // Clear a field's error as soon as the customer edits it.
        const name = (e.target as unknown as { name: string }).name as keyof Errors;
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
      }}
      noValidate className="grid items-start gap-6 lg:grid-cols-[1fr_380px] lg:gap-8">
      <div className="space-y-6">
        <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 className="font-bold text-ink">Delivery Information</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Full name *" error={errors.name}>
              <input name="name" autoComplete="name" className={inputClass} aria-invalid={!!errors.name} />
            </Field>
            <Field label="Mobile number *" error={errors.phone}>
              <input
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                className={inputClass}
                aria-invalid={!!errors.phone}
              />
            </Field>
            <Field label="Division *" error={errors.division}>
              <select
                name="division"
                value={division}
                onChange={(e) => {
                  setDivision(e.target.value);
                  setDistrict("");
                }}
                className={inputClass}
                aria-invalid={!!errors.division}
              >
                <option value="">Select division</option>
                {divisionNames.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="District *" error={errors.district}>
              <select
                name="district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                disabled={!division}
                className={`${inputClass} disabled:bg-surface disabled:text-muted`}
                aria-invalid={!!errors.district}
              >
                <option value="">{division ? "Select district" : "Select division first"}</option>
                {(divisions[division] ?? []).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Area / Thana">
              <input name="area" className={inputClass} placeholder="e.g. Mirpur" />
            </Field>
            <Field label="Email (optional)">
              <input name="email" type="email" autoComplete="email" className={inputClass} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Full address *" error={errors.address}>
                <textarea
                  name="address"
                  rows={2}
                  autoComplete="street-address"
                  placeholder="House, road, area"
                  className={inputClass}
                  aria-invalid={!!errors.address}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Order note (optional)">
                <textarea name="note" rows={2} className={inputClass} placeholder="Anything we should know about delivery?" />
              </Field>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 className="font-bold text-ink">Payment Method</h2>
          <div className="mt-4 space-y-3">
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-brand bg-brand-light/50 p-4">
              <input type="radio" name="payment" value="cod" defaultChecked className="h-4 w-4 accent-brand" />
              <Banknote size={20} className="text-brand" />
              <span>
                <span className="block text-sm font-semibold text-ink">Cash on Delivery</span>
                <span className="block text-xs text-muted">Pay in cash when you receive your order</span>
              </span>
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              {site.payments.mobile.map((m) => (
                <label
                  key={m.id}
                  className={`flex items-center gap-3 rounded-xl border border-line p-4 ${m.available ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}
                >
                  <input type="radio" name="payment" value={m.id} disabled={!m.available} className="h-4 w-4 accent-brand" />
                  <span>
                    <span className="block text-sm font-semibold text-ink">{m.label}</span>
                    {!m.available && <span className="block text-[11px] text-muted">Coming soon</span>}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 lg:sticky lg:top-40">
        <div className="rounded-2xl border border-line bg-white p-5">
          <h2 className="mb-4 font-bold text-ink">Your Order</h2>
          <ul className="space-y-3">
            {lines.map(({ product, qty }) => (
              <li key={product.slug} className="flex items-center gap-3">
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  category={product.category}
                  className="h-14 w-14 shrink-0 rounded-lg"
                  iconSize={22}
                  sizes="56px"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-medium text-ink">{product.name}</p>
                  <p className="text-xs text-muted">
                    {qty} × {formatBDT(product.price)}
                  </p>
                </div>
                <span className="text-sm font-semibold text-ink">{formatBDT(product.price * qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-medium text-ink">{formatBDT(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">
                Delivery {district && <span className="text-xs">({site.delivery[zone].label})</span>}
              </dt>
              <dd className="text-right font-medium text-ink">
                {district ? formatBDT(deliveryCharge) : <span className="text-xs text-muted">Select district</span>}
              </dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base">
              <dt className="font-semibold text-ink">Total</dt>
              <dd className="font-bold text-ink">{formatBDT(total)}</dd>
            </div>
          </dl>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          <Lock size={15} /> {submitting ? "Placing order…" : "Place Order"}
        </button>
        <p className="text-center text-xs text-muted">
          By placing the order you agree to our{" "}
          <Link href="/terms-and-conditions" className="underline hover:text-brand">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/return-refund-policy" className="underline hover:text-brand">
            Return Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
