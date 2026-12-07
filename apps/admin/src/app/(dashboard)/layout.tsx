import Sidebar from "@/components/Sidebar";
import { requireAdmin } from "@/lib/session";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Loads the admin for the sidebar. Pages still call requireAdmin() themselves,
  // because a layout doesn't re-run on every navigation.
  const admin = await requireAdmin();

  return (
    <div className="flex min-h-screen">
      <Sidebar admin={{ name: admin.name, email: admin.email }} />
      <main className="flex-1 overflow-x-hidden p-6 lg:p-8">{children}</main>
    </div>
  );
}
