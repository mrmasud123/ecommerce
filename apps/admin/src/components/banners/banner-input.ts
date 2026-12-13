import type { AdminBanner, BannerInput } from "@ecommerce/types";

// A banner as the API's input, with some fields changed (for show / hide and reordering)
export function bannerToInput(b: AdminBanner, changes: Partial<BannerInput> = {}): BannerInput {
  return {
    placement: b.placement,
    eyebrow: b.eyebrow,
    title: b.title,
    subtitle: b.subtitle,
    ctaLabel: b.ctaLabel,
    ctaUrl: b.ctaUrl,
    imageUrl: b.imageUrl,
    mobileImageUrl: b.mobileImageUrl,
    sortOrder: b.sortOrder,
    isActive: b.isActive,
    startsAt: b.startsAt ?? null,
    endsAt: b.endsAt ?? null,
    ...changes,
  };
}

export type BannerStatus = "live" | "scheduled" | "ended" | "hidden";

// What the store does with the banner right now
export function bannerStatus(b: AdminBanner, now = Date.now()): BannerStatus {
  if (!b.isActive) return "hidden";
  if (b.startsAt && new Date(b.startsAt).getTime() > now) return "scheduled";
  if (b.endsAt && new Date(b.endsAt).getTime() <= now) return "ended";
  return "live";
}

export const STATUS_BADGE: Record<BannerStatus, { label: string; color: "success" | "info" | "warning" | "gray" }> = {
  live: { label: "Live", color: "success" },
  scheduled: { label: "Scheduled", color: "info" },
  ended: { label: "Ended", color: "warning" },
  hidden: { label: "Hidden", color: "gray" },
};

// ISO → the value a <input type="datetime-local"> shows, in the admin's own time zone
export function toLocalInput(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// <input type="datetime-local"> value → ISO, or null when empty
export function fromLocalInput(value: string): string | null {
  return value ? new Date(value).toISOString() : null;
}
