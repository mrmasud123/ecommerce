import ComingSoon from "@/components/common/coming-soon";
import { site } from "@/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = { title: `Delivery Settings | ${site.name} Admin` };

// TODO: build this page. Placeholder so the sidebar link works.
export default function SettingsDeliveryPage() {
  return (
    <ComingSoon
      title="Delivery Settings"
      description="Delivery zones, charges and delivery times."
    />
  );
}
