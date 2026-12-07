import type { ReactNode } from "react";
import Breadcrumb from "./Breadcrumb";

export default function PageHeader({
  title,
  subtitle,
  breadcrumb,
  action,
}: {
  title: string;
  subtitle?: string;
  // Label for the last breadcrumb, when the URL segment isn't readable (e.g. an id).
  breadcrumb?: string;
  // Optional element shown on the right of the title, e.g. a "New" button.
  action?: ReactNode;
}) {
  return (
    <div className="mb-6">
      <Breadcrumb current={breadcrumb} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}
