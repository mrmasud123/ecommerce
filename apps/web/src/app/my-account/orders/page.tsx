import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PackageOpen } from "lucide-react";
import AccountLayout from "@/components/account/AccountLayout";
import OrderCard from "@/components/account/OrderCard";
import { getCurrentUser } from "@/lib/session";
import { getMyOrders } from "@/lib/orders";

export const metadata: Metadata = { title: "My Orders" };

// The logged-in customer's orders, newest first. Orders placed as a guest don't show here.
export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/my-account/orders");
  const orders = await getMyOrders();

  return (
    <AccountLayout title="My Orders" subtitle="Track your orders and see your order history.">
      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-4 py-16 text-center">
          <PackageOpen size={36} className="text-gray-300" />
          <p className="mt-3 font-semibold text-ink">No orders yet</p>
          <p className="mt-1 text-sm text-gray-400">When you place an order, it will show up here.</p>
          <Link href="/shop" className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </AccountLayout>
  );
}
