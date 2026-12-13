import type { AdminCustomerDetail } from "@ecommerce/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import CustomerAvatar from "@/components/customers/customer-avatar";
import CustomerForm from "@/components/customers/customer-form";
import { CustomerStatusBadge } from "@/components/customers/customer-status";
import { site } from "@/config/site";
import { API_URL } from "@/lib/auth-config";
import { formatDate } from "@/lib/format";
import { authHeader, requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Customer | ${site.name} Admin` };

export default async function EditCustomerPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; saved?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { created, saved } = await searchParams;

  const res = await fetch(`${API_URL}/admin/customers/${encodeURIComponent(id)}`, {
    headers: await authHeader(),
    cache: "no-store",
  });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Couldn't load the customer (${res.status})`);
  const customer = (await res.json()) as AdminCustomerDetail;

  return (
    <div>
      <PageBreadcrumb pageTitle="Customer" />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <CustomerAvatar name={customer.name} avatarUrl={customer.avatarUrl} className="size-12" />
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">{customer.name}</h2>
            <CustomerStatusBadge status={customer.status} />
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {customer.email} · customer since {formatDate(customer.createdAt)}
          </p>
        </div>
      </div>
      {(created || saved) && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-400"
        >
          {created ? "Customer created. They can sign in with their email and password." : "Changes saved."}
        </div>
      )}
      {/* key: start the form fresh after a save brings new data */}
      <CustomerForm key={customer.updatedAt} customer={customer} />
    </div>
  );
}
