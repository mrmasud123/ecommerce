import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { HourglassIcon } from "@/icons";

// Placeholder for an admin page that is in the menu but not built yet.
export default function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <PageBreadcrumb pageTitle={title} />
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center dark:border-gray-800 dark:bg-white/3">
        <span className="theme-alimon mb-5 flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
          <HourglassIcon className="size-7" />
        </span>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">{title} is coming soon</h3>
        <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">{description}</p>
      </div>
    </div>
  );
}
