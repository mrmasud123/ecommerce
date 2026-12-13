import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { categoryStyle } from "@/lib/category-style";

export default async function CategoryRail() {
  // Empty categories would lead to an empty shop page, so they are left out
  const categories = (await getCategories()).filter((c) => c.productCount > 0);
  if (categories.length === 0) return null;

  return (
    <section className="container-x py-8">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="text-lg font-bold text-ink sm:text-2xl">Shop by Category</h2>
          <p className="mt-1 text-xs text-muted sm:text-sm">Find what you need, faster</p>
        </div>
        <Link href="/shop" className="text-xs font-semibold text-brand hover:underline sm:text-sm">
          View All
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        {categories.map((c) => {
          const { icon: Icon, tile, iconColor } = categoryStyle(c.slug);
          const count = c.productCount;
          return (
            <Link
              key={c.slug}
              href={`/shop?category=${c.slug}`}
              className="group flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-center transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${tile}`}>
                <Icon size={28} strokeWidth={1.6} className={iconColor} />
              </span>
              <span>
                <span className="block text-sm font-semibold leading-tight text-ink group-hover:text-brand">{c.name}</span>
                <span className="mt-0.5 block text-[11px] text-muted">{count === 1 ? "1 product" : `${count} products`}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
