import { AdminProvider } from "@/context/admin-context";
import AdminShell from "@/layout/app-layout/admin-shell";
import { requireAdmin } from "@/lib/session";

// Every page in (admin) needs a logged-in admin. The API checks the token and the
// account's role; anyone else goes to /signin.
// A layout isn't re-run on every navigation, so pages and server actions that read or
// change data should also call requireAdmin(), and the API guards its admin routes.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <AdminProvider admin={admin}>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
