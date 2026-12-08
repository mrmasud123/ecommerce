import { site } from "@/config/site";
import { cn } from "@/utils";

// The Alimon Express logo, matching the storefront's: a green "A" mark + Alimon / EXPRESS.
// Always green (.theme-alimon), even where the admin's brand colour is different.
// light: white text, for the green sign-in panel. iconOnly: just the "A", for the collapsed sidebar.
export default function BrandLogo({
  light = false,
  iconOnly = false,
  className,
}: {
  light?: boolean;
  iconOnly?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("theme-alimon flex items-center gap-2.5", className)} aria-label={site.name}>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl text-xl font-black",
          light ? "bg-white text-brand-600" : "bg-brand-500 text-white shadow-lg shadow-brand-500/30",
        )}
      >
        A
      </span>
      {!iconOnly && (
        <span className="leading-none">
          <span className={cn("block text-xl font-extrabold tracking-tight", light ? "text-white" : "text-gray-900 dark:text-white")}>
            {site.shortName}
          </span>
          <span className={cn("block text-[10px] font-semibold tracking-[0.3em] uppercase", light ? "text-brand-100" : "text-brand-500")}>
            Express
          </span>
        </span>
      )}
    </div>
  );
}
