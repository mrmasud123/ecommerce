import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Package, User, ShoppingBag, ChevronRight } from "lucide-react";
import AccountLayout from "@/components/account/AccountLayout";
import { getCurrentUser } from "@/lib/session";
import { getMyOrders } from "@/lib/orders";
import { formatBDT } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "My Account" };

export default async function MyAccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login"); // no session, or it expired

  const recent = (await getMyOrders()).slice(0, 3);

  return (
    <AccountLayout title="My Account" subtitle={`Welcome back, ${user.name}.`}>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { href: "/my-account/orders", label: "My orders", desc: "Track your orders", icon: Package },
          { href: "/profile", label: "Profile", desc: "Your name, phone and address", icon: User },
          { href: "/shop", label: "Continue shopping", desc: "Browse all products", icon: ShoppingBag },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="rounded-2xl border border-gray-100 bg-white p-5 transition hover:border-brand">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-light">
              <c.icon size={18} className="text-brand" />
            </span>
            <p className="mt-3 font-semibold text-ink">{c.label}</p>
            <p className="mt-0.5 text-xs text-gray-500">{c.desc}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-ink">Recent orders</h2>
          <Link href="/my-account/orders" className="flex items-center gap-1 text-xs font-medium text-ink hover:underline">
            View all <ChevronRight size={12} />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="mt-4 rounded-xl bg-surface px-4 py-8 text-center text-sm text-gray-500">
            You have no orders yet.{" "}
            <Link href="/shop" className="font-medium text-brand">
              Start shopping
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-gray-100 text-sm">
            {recent.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                <span>
                  <span className="block font-medium text-ink">#{o.id}</span>
                  <span className="text-xs text-gray-500">{o.date}</span>
                </span>
                <span className="text-xs text-gray-500">{o.status}</span>
                <span className="font-semibold text-ink">{formatBDT(o.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-6 text-xs text-gray-500">
        Need help with an order? Call{" "}
        <a href={site.contact.phoneHref} className="font-medium text-brand">
          {site.contact.phone}
        </a>
        .
      </p>
    </AccountLayout>
  );
}
