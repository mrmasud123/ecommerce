import ComingSoon from "@/components/common/coming-soon";
import { site } from "@/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = { title: `Customers | ${site.name} Admin` };

// TODO: build this page. Placeholder so the sidebar link works.
export default function CustomersPage() {
  return (
    <ComingSoon
      title="Customers"
      description="See customer accounts and their order history."
    />
  );
}
