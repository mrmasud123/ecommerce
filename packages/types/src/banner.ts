// Banners are images with optional text and a button, managed in the admin panel.
// Placement says where the store shows them; the hero slider on the home page is HERO_SLIDER.

export type BannerPlacement = 'HERO_SLIDER' | 'HOME_PROMO' | 'CATEGORY_TOP' | 'POPUP';

// A banner the store shows now (GET /api/banners?placement=HERO_SLIDER), in the admin's order.
export type Banner = {
  id: string;
  eyebrow?: string; // small line above the title
  title?: string;
  subtitle?: string;
  ctaLabel?: string; // button text; no button without both label and link
  ctaUrl?: string;
  imageUrl: string;
  mobileImageUrl?: string; // used on small screens when set
};

// Everything about a banner, for the admin panel (GET /api/admin/banners).
export type AdminBanner = Banner & {
  placement: BannerPlacement;
  sortOrder: number;
  isActive: boolean;
  startsAt?: string; // ISO; not shown before this
  endsAt?: string; // ISO; not shown after this
  createdAt: string;
  updatedAt: string;
};

// Body of POST /api/admin/banners and PATCH /api/admin/banners/:id.
export type BannerInput = {
  placement?: BannerPlacement; // HERO_SLIDER when not given
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaUrl?: string; // a path on the store (/shop?category=…) or a full link
  imageUrl: string;
  mobileImageUrl?: string;
  sortOrder?: number; // new banners go last when not given
  isActive?: boolean;
  startsAt?: string | null; // ISO date-time, or null/empty for "right away"
  endsAt?: string | null; // ISO date-time, or null/empty for "no end"
};
