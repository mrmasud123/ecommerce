import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ShopClient, { type SortValue } from "@/components/shop/ShopClient";
import { getAllProducts, getCategories } from "@/lib/catalog";
import Newsletter from "@/components/Newsletter";
import MobileBottomNav from "@/components/MobileBottomNav";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse home & kitchen, smart gadgets, lifestyle, fashion, personal care and gift products.",
};

const SORTS: SortValue[] = ["featured", "newest", "price-asc", "price-desc", "discount"];

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

  const query = first(params.q);
  const category = first(params.category);
  const sort = first(params.sort);

  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);

  const initial = {
    query,
    categories: categories.some((c) => c.slug === category) ? [category] : [],
    sort: (SORTS as string[]).includes(sort) ? (sort as SortValue) : "featured",
  };

  return (
    <>
      <Header />
      {/* key: a new search or category link from the header resets the filters */}
      <ShopClient key={`${query}|${category}|${sort}`} products={products} initial={initial} />
      <Newsletter />
      <Footer />
      <MobileBottomNav />
    </>
  );
}
