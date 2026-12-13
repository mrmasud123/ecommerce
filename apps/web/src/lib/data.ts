// Storefront types and static content.
//
// Products and categories come from the API (see ./catalog.ts) and are managed in the admin panel.
// Hero slides come from the API too (getHeroSlides). This file keeps the shapes the storefront
// uses, plus content that isn't in the database yet: the home page section titles.

// A category's slug, e.g. "home-kitchen"
export type CategorySlug = string;

export type Category = {
  slug: CategorySlug;
  name: string;
  description: string;
  image?: string;
  productCount: number; // products on sale, sub-categories included
};

export type HomeSection = "featured" | "best-sellers" | "trending" | "new-arrivals" | "special-offers";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug; // the top-level category, so shop filters include sub-categories
  categoryName: string;
  price: number; // selling price, BDT
  regularPrice?: number; // shown struck through when higher than price
  stock: number;
  image?: string; // main photo; a category placeholder is shown without one
  description: string;
  highlights: string[];
  isFeatured: boolean;
  isNew: boolean; // added in the last 30 days
  createdAt: string; // ISO date
  // Only on the product page
  images?: string[];
  specifications?: { label: string; value: string }[];
};

export const homeSections: { id: HomeSection; title: string; subtitle: string }[] = [
  { id: "featured", title: "Featured Products", subtitle: "Hand-picked favourites from every category" },
  { id: "best-sellers", title: "Best Sellers", subtitle: "What customers are ordering most" },
  { id: "trending", title: "Trending Products", subtitle: "Popular right now" },
  { id: "new-arrivals", title: "New Arrivals", subtitle: "Just added to the store" },
  { id: "special-offers", title: "Special Offers", subtitle: "Limited-time prices on selected items" },
];

