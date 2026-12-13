"use client";

import type { AdminOrderDetail, OrderUpdateInput, PaymentStatus } from "@ecommerce/types";
import { useRef, useState, useTransition } from "react";
import { updateOrderAction } from "@/app/actions/orders";
import { FormCard, Labeled } from "@/components/common/form-card";
import SearchSelect from "@/components/common/search-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { withToast } from "@/components/ui/toast";
import { Link, useRouter } from "@/i18n/navigation";
import { formatBDT } from "@/lib/format";
import { PAYMENT_STATUS_LABEL } from "./order-labels";

const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;

// Correct an order after checkout: contact, delivery address and charge, payment, courier, admin note.
// The items can't be changed here.
export default function OrderEditForm({ order }: { order: AdminOrderDetail }) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState("");
  const top = useRef<HTMLDivElement>(null);

  const [customerName, setCustomerName] = useState(order.customerName);
  const [customerPhone, setCustomerPhone] = useState(order.customerPhone);
  const [customerEmail, setCustomerEmail] = useState(order.customerEmail ?? "");
  const [shippingName, setShippingName] = useState(order.shipping.name);
  const [shippingPhone, setShippingPhone] = useState(order.shipping.phone);
  const [address, setAddress] = useState(order.shipping.address);
  const [area, setArea] = useState(order.shipping.area);
  const [district, setDistrict] = useState(order.shipping.district);
  const [division, setDivision] = useState(order.shipping.division ?? "");
  const [shippingTotal, setShippingTotal] = useState(String(order.shippingTotal));
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(order.paymentStatus);
  const [courier, setCourier] = useState(order.courier ?? "");
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber ?? "");
  const [adminNote, setAdminNote] = useState(order.adminNote ?? "");

  // The new total, as the API will work it out
  const delivery = Number(shippingTotal) || 0;
  const newTotal = order.subtotal - order.discountTotal + delivery;

  function fail(message: string) {
    setError(message);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (customerName.trim().length < 2) return fail("Customer name must be at least 2 characters.");
    if (!BD_PHONE.test(customerPhone.replace(/[\s-]/g, ""))) return fail("Enter a valid customer mobile number, e.g. 01712345678.");
    if (shippingName.trim().length < 2) return fail("Receiver name must be at least 2 characters.");
    if (!BD_PHONE.test(shippingPhone.replace(/[\s-]/g, ""))) return fail("Enter a valid receiver mobile number, e.g. 01712345678.");
    if (address.trim().length < 5) return fail("Enter the full address (house, road, area).");
    if (area.trim().length < 2) return fail("Enter the area / thana.");
    if (district.trim().length < 2) return fail("Enter the district.");
    if (shippingTotal === "" || Number(shippingTotal) < 0) return fail("Enter the delivery charge (0 or more).");

    const input: OrderUpdateInput = {
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim() || null,
      shippingName: shippingName.trim(),
      shippingPhone: shippingPhone.trim(),
      address: address.trim(),
      area: area.trim(),
      district: district.trim(),
      division: division.trim() || null,
      shippingTotal: Number(shippingTotal),
      paymentStatus,
      courier: courier.trim() || null,
      trackingNumber: trackingNumber.trim() || null,
      adminNote: adminNote.trim() || null,
    };

    startSaving(async () => {
      const result = await withToast(updateOrderAction(order.id, input), {
        loading: "Saving order…",
        success: `Order ${order.orderNumber} saved`,
        error: "Couldn't save the order",
      });
      if (result.error) return fail(result.error);
      router.push(`/orders/${order.id}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-3" noValidate>
      <div ref={top} className="scroll-mt-24 xl:col-span-3" />
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 xl:col-span-3 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
        >
          {error}
        </div>
      )}

      {/* ── Main column ── */}
      <div className="space-y-6 xl:col-span-2">
        <FormCard title="Customer" subtitle="Who placed the order.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Labeled label="Name" required htmlFor="customerName">
              <Input id="customerName" maxLength={100} value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
            </Labeled>
            <Labeled label="Mobile number" required htmlFor="customerPhone">
              <Input id="customerPhone" type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
            </Labeled>
            <div className="sm:col-span-2">
              <Labeled label="Email" htmlFor="customerEmail">
                <Input id="customerEmail" type="email" maxLength={150} value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
              </Labeled>
            </div>
          </div>
        </FormCard>

        <FormCard title="Delivery address" subtitle="Where the courier takes the parcel.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Labeled label="Receiver name" required htmlFor="shippingName">
              <Input id="shippingName" maxLength={100} value={shippingName} onChange={(e) => setShippingName(e.target.value)} />
            </Labeled>
            <Labeled label="Receiver mobile" required htmlFor="shippingPhone">
              <Input id="shippingPhone" type="tel" value={shippingPhone} onChange={(e) => setShippingPhone(e.target.value)} />
            </Labeled>
            <div className="sm:col-span-2">
              <Labeled label="Address" required htmlFor="address" hint="House, road, area.">
                <Textarea id="address" rows={2} maxLength={300} value={address} onChange={(e) => setAddress(e.target.value)} />
              </Labeled>
            </div>
            <Labeled label="Area / Thana" required htmlFor="area">
              <Input id="area" maxLength={100} value={area} onChange={(e) => setArea(e.target.value)} />
            </Labeled>
            <Labeled label="District" required htmlFor="district">
              <Input id="district" maxLength={50} value={district} onChange={(e) => setDistrict(e.target.value)} />
            </Labeled>
            <Labeled label="Division" htmlFor="division">
              <Input id="division" maxLength={50} value={division} onChange={(e) => setDivision(e.target.value)} />
            </Labeled>
          </div>
        </FormCard>

        <FormCard title="Admin note" subtitle="Only admins see this. The customer never does.">
          <Textarea id="adminNote" rows={3} maxLength={1000} value={adminNote} onChange={(e) => setAdminNote(e.target.value)} />
        </FormCard>
      </div>

      {/* ── Side column ── */}
      <div className="space-y-6">
        <FormCard title="Charges and payment">
          <Labeled
            label="Delivery charge (৳)"
            required
            htmlFor="shippingTotal"
            hint="Not changed automatically when the district changes: set it here."
          >
            <Input
              id="shippingTotal"
              type="number"
              min="0"
              step="1"
              value={shippingTotal}
              onChange={(e) => setShippingTotal(e.target.value)}
            />
          </Labeled>
          <dl className="space-y-1 rounded-xl bg-gray-50 p-3 text-sm dark:bg-white/5">
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <dt>Items</dt>
              <dd>{formatBDT(order.subtotal - order.discountTotal)}</dd>
            </div>
            <div className="flex justify-between font-semibold text-gray-800 dark:text-white/90">
              <dt>New total</dt>
              <dd>{formatBDT(newTotal)}</dd>
            </div>
          </dl>
          <Labeled label="Payment status" htmlFor="paymentStatus">
            <SearchSelect
              id="paymentStatus"
              options={Object.entries(PAYMENT_STATUS_LABEL).map(([value, label]) => ({ value, label }))}
              value={paymentStatus}
              onChange={(value) => setPaymentStatus(value as PaymentStatus)}
            />
          </Labeled>
        </FormCard>

        <FormCard title="Courier" subtitle="Optional. Fill in once the parcel is handed over.">
          <Labeled label="Courier" htmlFor="courier" hint="e.g. Pathao, Steadfast, RedX">
            <Input id="courier" maxLength={50} value={courier} onChange={(e) => setCourier(e.target.value)} />
          </Labeled>
          <Labeled label="Tracking number" htmlFor="trackingNumber">
            <Input id="trackingNumber" maxLength={100} value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} />
          </Labeled>
        </FormCard>

        <div className="sticky bottom-4 z-10 flex gap-3 rounded-2xl border border-gray-200 bg-white/90 p-3 shadow-theme-lg backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
          <Button render={<Link href={`/orders/${order.id}`} />} nativeButton={false} variant="outline" className="flex-1">
            Cancel
          </Button>
          <Button type="submit" disabled={saving} className="flex-1">
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>
    </form>
  );
}
