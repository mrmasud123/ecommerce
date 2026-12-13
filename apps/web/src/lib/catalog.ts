// Products and categories from the API, for server components.
//
// Responses are cached for a minute, so changes made in the admin panel show up on the store
// within about a minute. If the API can't be reached, these return empty lists (and log why),
// so the site still renders instead of crashing.
import type { Banner, Category as ApiCategory, Paginated, Product as ApiProduct, ProductDetail } from "@ecommerce/types";
import type { Category, HomeSection, Product } from "./data";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const REVALIDATE = 60; // seconds
const NEW_FOR_DAYS = 30;

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: REVALIDATE, tags: ["catalog"] } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return (await res.json()) as T;
  } catch (err) {
    console.error(`Catalog: GET ${path} failed:`, err instanceof Error ? err.message : err);
    return null;
  }
}

// ─── Hero slides ─────────────────────────────────────────────────────────────

// The home page slider, managed in the admin panel under Hero Slides. Empty hides the slider.
export async function getHeroSlides(): Promise<Banner[]> {
  return (await get<Banner[]>("/banners?placement=HERO_SLIDER")) ?? [];
}

// ─── Categories ──────────────────────────────────────────────────────────────

async function allCategories(): Promise<ApiCategory[]> {
  return (await get<ApiCategory[]>("/categories")) ?? [];
}

// Top-level categories, in the admin's order
export async function getCategories(): Promise<Category[]> {
  return (await allCategories())
    .filter((c) => !c.parentId)
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      description: c.description ?? "",
      image: c.imageUrl,
      productCount: c.productCount ?? 0,
    }));
}

export async function getCategory(slug: string): Promise<Category | undefined> {
  return (await getCategories()).find((c) => c.slug === slug);
}

// Maps each category slug to its top-level category: products in "kettles" count as "home-kitchen"
async function topLevel(): Promise<(slug: string) => { slug: string; name: string } | undefined> {
  const list = await allCategories();
  const byId = new Map(list.map((c) => [c.id, c]));
  const bySlug = new Map(list.map((c) => [c.slug, c]));
  return (slug) => {
    const c = bySlug.get(slug);
    if (!c) return undefined;
    const top = c.parentId ? (byId.get(c.parentId) ?? c) : c;
    return { slug: top.slug, name: top.name };
  };
}

// ─── Products ────────────────────────────────────────────────────────────────

function toProduct(p: ApiProduct, top: (slug: string) => { slug: string; name: string } | undefined): Product {
  const parent = top(p.category);
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: parent?.slug ?? p.category,
    categoryName: parent?.name ?? p.categoryName,
    price: p.price,
    regularPrice: p.oldPrice ?? undefined,
    stock: p.stock,
    image: p.imageUrl ?? undefined,
    description: p.description,
    highlights: p.highlights,
    isFeatured: p.isFeatured,
    isNew: Date.now() - new Date(p.createdAt).getTime() < NEW_FOR_DAYS * 24 * 60 * 60 * 1000,
    createdAt: p.createdAt,
  };
}

type ProductQuery = {
  limit?: number;
  page?: number;
  category?: string;
  sort?: "newest" | "price-asc" | "price-desc" | "best-selling" | "popular";
  featured?: boolean;
  onSale?: boolean;
};

export async function getProducts(query: ProductQuery = {}): Promise<{ items: Product[]; total: number }> {
  const params = new URLSearchParams();
  params.set("limit", String(query.limit ?? 12));
  if (query.page) params.set("page", String(query.page));
  if (query.category) params.set("category", query.category);
  if (query.sort) params.set("sort", query.sort);
  if (query.featured) params.set("featured", "1");
  if (query.onSale) params.set("onSale", "1");

  const [data, top] = await Promise.all([get<Paginated<ApiProduct>>(`/products?${params}`), topLevel()]);
  return { items: (data?.items ?? []).map((p) => toProduct(p, top)), total: data?.total ?? 0 };
}

// Every product on sale, for the shop page (which filters and sorts in the browser).
// Fine for a few hundred products; past that the shop should page through the API instead.
export async function getAllProducts(): Promise<Product[]> {
  const first = await getProducts({ limit: 100, sort: "newest" });
  const pages = Math.ceil(first.total / 100);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) => getProducts({ limit: 100, page: i + 2, sort: "newest" })),
  );
  return [...first.items, ...rest.flatMap((r) => r.items)];
}

const SECTION_QUERY: Record<HomeSection, ProductQuery> = {
  featured: { featured: true, sort: "best-selling" },
  "best-sellers": { sort: "best-selling" },
  trending: { sort: "popular" },
  "new-arrivals": { sort: "newest" },
  "special-offers": { onSale: true, sort: "newest" },
};

export async function getSectionProducts(section: HomeSection, limit = 10): Promise<Product[]> {
  return (await getProducts({ ...SECTION_QUERY[section], limit })).items;
}

// One product with its gallery and specifications, or undefined if it isn't on sale
export async function getProduct(slug: string): Promise<Product | undefined> {
  const [detail, top] = await Promise.all([get<ProductDetail>(`/products/${encodeURIComponent(slug)}`), topLevel()]);
  if (!detail) return undefined;
  const images = detail.images.map((img) => img.url);
  return {
    ...toProduct(detail, top),
    image: detail.imageUrl ?? images[0],
    images,
    specifications: detail.specifications,
  };
}

// Same category first, then best sellers from elsewhere; never the product itself
export async function getRelatedProducts(product: Product, limit = 8): Promise<Product[]> {
  const [same, popular] = await Promise.all([
    getProducts({ category: product.category, sort: "best-selling", limit: limit + 1 }),
    getProducts({ sort: "best-selling", limit: limit + 1 }),
  ]);
  const seen = new Set([product.id]);
  const result: Product[] = [];
  for (const p of [...same.items, ...popular.items]) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    result.push(p);
  }
  return result.slice(0, limit);
}
