import ComingSoon from "@/components/common/coming-soon";
import { site } from "@/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = { title: `Reports | ${site.name} Admin` };

// TODO: build this page. Placeholder so the sidebar link works.
export default function ReportsPage() {
  return (
    <ComingSoon
      title="Reports"
      description="Sales, orders and best-selling products over time."
    />
  );
}
