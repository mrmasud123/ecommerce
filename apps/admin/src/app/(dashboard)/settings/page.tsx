import ComingSoon from "@/components/ComingSoon";
import { requireAdmin } from "@/lib/session";

export default async function Page() {
  await requireAdmin();
  return <ComingSoon title="Settings" subtitle="Shipping, VAT, payments and store settings." />;
}
