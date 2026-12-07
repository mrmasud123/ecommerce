import PageHeader from "@/components/PageHeader";
import { requireAdmin } from "@/lib/session";

// Placeholder numbers — these will come from a reports endpoint in the API.
const stats = [
  { label: "Total sales", value: "—" },
  { label: "Orders", value: "—" },
  { label: "Products", value: "—" },
  { label: "Vendors", value: "—" },
];

export default async function DashboardPage() {
  const admin = await requireAdmin();

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Welcome back, ${admin.name}. Here's an overview of your store.`} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-white p-5">
            <p className="text-xs font-medium text-muted">{s.label}</p>
            <p className="mt-2 text-2xl font-extrabold">{s.value}</p>
          </div>
        ))}
      </div>
    </>
  );
}
