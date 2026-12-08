import ComingSoon from "@/components/common/coming-soon";
import { site } from "@/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = { title: `Returns & Refunds | ${site.name} Admin` };

// TODO: build this page. Placeholder so the sidebar link works.
export default function OrdersReturnsPage() {
  return (
    <ComingSoon
      title="Returns & Refunds"
      description="Handle return requests and refunds."
    />
  );
}
