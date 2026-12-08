import ComingSoon from "@/components/common/coming-soon";
import { site } from "@/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = { title: `Payouts | ${site.name} Admin` };

// TODO: build this page. Placeholder so the sidebar link works.
export default function VendorsPayoutsPage() {
  return (
    <ComingSoon
      title="Payouts"
      description="Track what each vendor is owed and what has been paid."
    />
  );
}
