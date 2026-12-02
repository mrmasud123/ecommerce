import PageHeader from "./PageHeader";

// Placeholder for sections that are not built yet.
export default function ComingSoon({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="rounded-2xl border border-dashed border-line bg-white py-16 text-center text-sm text-muted">
        This section is not built yet.
      </div>
    </>
  );
}
