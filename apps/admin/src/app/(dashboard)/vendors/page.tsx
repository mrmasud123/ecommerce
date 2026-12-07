import ComingSoon from "@/components/ComingSoon";
import { requireAdmin } from "@/lib/session";

export default async function Page() {
  await requireAdmin();
  return <ComingSoon title="Vendors" subtitle="Approve vendors and set their commission." />;
}
