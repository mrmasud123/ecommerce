"use client";

import type { AdminCustomerDetail, CustomerInput } from "@ecommerce/types";
import { useRef, useState, useTransition } from "react";
import { deleteCustomersAction, saveCustomerAction } from "@/app/actions/customers";
import ConfirmDialog from "@/components/common/confirm-dialog";
import { DetailStat, FormCard, Labeled } from "@/components/common/form-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { withToast } from "@/components/ui/toast";
import { Link, useRouter } from "@/i18n/navigation";
import { TrashBinIcon } from "@/icons";
import { formatBDT, formatDate } from "@/lib/format";
import CustomerAddresses from "./customer-addresses";
import CustomerOrders from "./customer-orders";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9][0-9 -]{5,18}[0-9]$/;

// Add / edit a customer. Fields follow the users table and the API's checks.
export default function CustomerForm({ customer }: { customer?: AdminCustomerDetail }) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState<string>();
  const top = useRef<HTMLDivElement>(null);
  const editing = Boolean(customer);

  const [name, setName] = useState(customer?.name ?? "");
  const [email, setEmail] = useState(customer?.email ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(customer?.dateOfBirth ?? "");
  const [bio, setBio] = useState(customer?.bio ?? "");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState((customer?.status ?? "ACTIVE") === "ACTIVE");

  function fail(message: string) {
    setError(message);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ─── Save / delete ───
  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(undefined);
    if (name.trim().length < 2) return fail("Name must be at least 2 characters.");
    if (!EMAIL.test(email.trim())) return fail("Enter a valid email address.");
    if (phone.trim() && !PHONE.test(phone.trim())) return fail("Enter a valid phone number, e.g. 01712345678.");
    if (!editing && !password) return fail("Set a password for the new customer.");
    if (password && password.length < 8) return fail("Password must be at least 8 characters.");

    const input: CustomerInput = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || null,
      password: password || undefined,
      status: isActive ? "ACTIVE" : "BLOCKED",
      dateOfBirth: dateOfBirth || null,
      bio: bio.trim() || null,
    };

    startSaving(async () => {
      const result = await withToast(saveCustomerAction(customer?.id ?? null, input), {
        loading: editing ? "Saving customer…" : "Creating customer…",
        success: editing ? `${input.name} saved` : `${input.name} added as a customer`,
        error: editing ? "Couldn't save the customer" : "Couldn't create the customer",
      });
      if ("error" in result) return fail(result.error);
      // if (editing) {
      //   router.replace(`/customers/${result.id}?saved=1`);
      //   router.refresh();
      // } else {
      //   router.push(`/customers/${result.id}?created=1`);
      // }
      router.push('/customers');
    });
  }

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, startDeleting] = useTransition();
  function remove() {
    if (!customer) return;
    setConfirmDelete(false);
    startDeleting(async () => {
      const result = await withToast(deleteCustomersAction([customer.id]), {
        loading: "Deleting customer…",
        success: `${customer.name} deleted`,
        error: "Couldn't delete the customer",
      });
      if (result.error) return fail(result.error);
      router.push("/customers");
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
        <FormCard title="Customer information">
          <Labeled label="Full name" required htmlFor="name">
            <Input
              id="name"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nusrat Jahan"
              autoComplete="off"
            />
          </Labeled>
          <div className="grid gap-5 sm:grid-cols-2">
            <Labeled label="Email" required htmlFor="email" hint="Used to sign in. Must not belong to another account.">
              <Input
                id="email"
                type="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                autoComplete="off"
              />
            </Labeled>
            <Labeled label="Phone" htmlFor="phone" hint="Optional. Must not belong to another account.">
              <Input
                id="phone"
                type="tel"
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01712345678"
                autoComplete="off"
              />
            </Labeled>
          </div>
          <Labeled label="Date of birth" htmlFor="dateOfBirth">
            <Input
              id="dateOfBirth"
              type="date"
              max={new Date().toISOString().slice(0, 10)}
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="sm:max-w-xs"
            />
          </Labeled>
          <Labeled label={`About (${bio.length}/500)`} htmlFor="bio" hint="Shown on the customer's profile.">
            <Textarea id="bio" rows={3} maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} />
          </Labeled>
        </FormCard>

        <FormCard
          title="Password"
          subtitle={
            !editing
              ? "The customer signs in with their email and this password."
              : customer?.hasPassword
                ? "Leave empty to keep the current password."
                : "This customer signs in with Google or Facebook. Setting a password lets them sign in with email too."
          }
        >
          <Labeled label={editing ? "New password" : "Password"} required={!editing} htmlFor="password" hint="At least 8 characters.">
            <Input
              id="password"
              type="password"
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </Labeled>
        </FormCard>

        {customer && <CustomerOrders orders={customer.recentOrders} orderCount={customer.orderCount} />}
        {customer && <CustomerAddresses addresses={customer.addresses} />}
      </div>

      {/* ── Side column ── */}
      <div className="space-y-6">
        <FormCard title="Account">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">Can sign in</span>
              <span className="block text-xs text-gray-500 dark:text-gray-400">
                Turn off to block the account. Orders and details are kept.
              </span>
            </span>
            <Switch checked={isActive} onCheckedChange={(checked) => setIsActive(Boolean(checked))} />
          </label>
        </FormCard>

        {customer && (
          <FormCard title="Details">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <DetailStat label="Orders" value={customer.orderCount} />
              <DetailStat label="Total spent" value={formatBDT(customer.totalSpent)} />
              <DetailStat label="Wallet" value={formatBDT(customer.walletBalance)} />
              <DetailStat label="Reward points" value={customer.rewardPoints} />
              <DetailStat label="Reviews" value={customer.reviewCount} />
              <DetailStat label="Email" value={customer.emailVerified ? "Verified" : "Not verified"} />
              <DetailStat label="Joined" value={formatDate(customer.createdAt)} />
              <DetailStat label="Last login" value={customer.lastLoginAt ? formatDate(customer.lastLoginAt) : "Never"} />
            </dl>
            <div className="border-t border-gray-100 pt-4 dark:border-gray-800">
              <Button
                type="button"
                variant="outline"
                disabled={deleting}
                onClick={() => setConfirmDelete(true)}
                className="w-full text-red-600 dark:text-red-400"
              >
                <TrashBinIcon className="size-4" />
                {deleting ? "Deleting…" : "Delete customer"}
              </Button>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Only customers without orders can be deleted. To stop someone using the store, turn off “Can sign in”.
              </p>
            </div>
          </FormCard>
        )}

        <div className="sticky bottom-4 z-10 flex gap-3 rounded-2xl border border-gray-200 bg-white/90 p-3 shadow-theme-lg backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
          <Button render={<Link href="/customers" />} nativeButton={false} variant="outline" className="flex-1">
            Cancel
          </Button>
          <Button type="submit" disabled={saving} className="flex-1">
            {saving ? "Saving…" : editing ? "Save changes" : "Create customer"}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={`Delete “${customer?.name}”?`}
        description="This can't be undone: their account, addresses, cart and reviews are removed."
        confirmLabel="Delete"
        destructive
        onClose={() => setConfirmDelete(false)}
        onConfirm={remove}
      />
    </form>
  );
}
