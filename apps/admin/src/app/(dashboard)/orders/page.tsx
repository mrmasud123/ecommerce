import ComingSoon from "@/components/ComingSoon";
import { requireAdmin } from "@/lib/session";

export default async function Page() {
  await requireAdmin();
  return <ComingSoon title="Orders" subtitle="Every order across all vendors." />;
}
