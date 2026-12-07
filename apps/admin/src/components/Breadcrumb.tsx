"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { navLinks } from "@/lib/nav";

type Crumb = { label: string; href: string };

const labelByHref = new Map(navLinks.map((l) => [l.href, l.label]));

// "add-new" → "Add new"
function humanize(segment: string) {
  const text = decodeURIComponent(segment).replace(/[-_]+/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Builds the trail from the URL: /products/add-new → Dashboard › Products › Add new.
// `current` replaces the last label, e.g. a product's name instead of its id in the URL.
export default function Breadcrumb({ current }: { current?: string }) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const crumbs: Crumb[] = [{ label: labelByHref.get("/")!, href: "/" }];
  segments.forEach((segment, i) => {
    const href = "/" + segments.slice(0, i + 1).join("/");
    crumbs.push({ label: labelByHref.get(href) ?? humanize(segment), href });
  });
  if (current) crumbs[crumbs.length - 1].label = current;

  return (
    <nav aria-label="Breadcrumb" className="mb-2">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1;
          return (
            <li key={crumb.href} className="flex items-center gap-1">
              {i > 0 && <ChevronRight size={14} aria-hidden className="text-line" />}
              {isLast ? (
                <span aria-current="page" className="flex items-center gap-1.5 font-medium text-ink">
                  {i === 0 && <Home size={14} aria-hidden />}
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="flex items-center gap-1.5 rounded transition-colors hover:text-brand"
                >
                  {i === 0 && <Home size={14} aria-hidden />}
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
