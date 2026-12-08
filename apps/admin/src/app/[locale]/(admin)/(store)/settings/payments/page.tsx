import ComingSoon from "@/components/common/coming-soon";
import { site } from "@/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = { title: `Payment Settings | ${site.name} Admin` };

// TODO: build this page. Placeholder so the sidebar link works.
export default function SettingsPaymentsPage() {
  return (
    <ComingSoon
      title="Payment Settings"
      description="Cash on Delivery and online payment options."
    />
  );
}
