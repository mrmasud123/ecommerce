import type { Metadata } from "next";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import CustomerForm from "@/components/customers/customer-form";
import { site } from "@/config/site";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Add Customer | ${site.name} Admin` };

export default async function NewCustomerPage() {
  await requireAdmin();
  return (
    <div>
      <PageBreadcrumb pageTitle="Add Customer" />
      <CustomerForm />
    </div>
  );
}
