import ComingSoon from "@/components/common/coming-soon";
import { site } from "@/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = { title: `Orders | ${site.name} Admin` };

// TODO: build this page. Placeholder so the sidebar link works.
export default function OrdersPage() {
  return (
    <ComingSoon
      title="Orders"
      description="See every order, update its status and print invoices."
    />
  );
}
