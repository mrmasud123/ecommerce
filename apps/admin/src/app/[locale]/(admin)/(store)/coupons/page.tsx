import ComingSoon from "@/components/common/coming-soon";
import { site } from "@/config/site";
import type { Metadata } from "next";

export const metadata: Metadata = { title: `Coupons | ${site.name} Admin` };

// TODO: build this page. Placeholder so the sidebar link works.
export default function CouponsPage() {
  return (
    <ComingSoon
      title="Coupons"
      description="Create discount codes and track their use."
    />
  );
}
