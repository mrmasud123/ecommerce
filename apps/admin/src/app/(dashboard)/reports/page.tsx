import ComingSoon from "@/components/ComingSoon";
import { requireAdmin } from "@/lib/session";

export default async function Page() {
  await requireAdmin();
  return <ComingSoon title="Reports" subtitle="Sales, revenue and vendor reports." />;
}
