import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function Breadcrumb({
  trail = [],
  current,
}: {
  trail?: { label: string; href: string }[];
  current: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs text-muted sm:text-sm">
      <Link href="/" className="shrink-0 hover:text-brand">
        Home
      </Link>
      {trail.map((t) => (
        <span key={t.href} className="flex shrink-0 items-center gap-1.5">
          <ChevronRight size={13} />
          <Link href={t.href} className="hover:text-brand">
            {t.label}
          </Link>
        </span>
      ))}
      <ChevronRight size={13} className="shrink-0" />
      <span className="truncate font-medium text-ink">{current}</span>
    </nav>
  );
}
