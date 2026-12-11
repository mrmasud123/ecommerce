import ComingSoon from "@/components/common/coming-soon";
import { site } from "@/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = { title: `Vendor Requests | ${site.name} Admin` };

// TODO: build this page. Placeholder so the sidebar link works.
export default function VendorsRequestsPage() {
  return (
    <ComingSoon
      title="Vendor Requests"
      description="Approve or reject new seller applications."
    />
  );
}
