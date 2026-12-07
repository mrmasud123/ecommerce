import Link from "next/link";
import { BadgePercent } from "lucide-react";
import ProductCard from "./ProductCard";
import type { Product } from "@/lib/data";

export default function SpecialOffers({ title, subtitle, products }: { title: string; subtitle: string; products: Product[] }) {
  return (
    <section className="bg-ink py-10 text-white">
      <div className="container-x">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent">
              <BadgePercent size={14} /> Save more today
            </p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">{title}</h2>
            <p className="mt-1 max-w-md text-sm text-white/60">{subtitle}</p>
          </div>
          <Link
            href="/shop?sort=discount"
            className="self-start rounded-full bg-brand px-5 py-2.5 text-sm font-semibold hover:bg-brand-dark sm:self-auto"
          >
            View All Offers
          </Link>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1 sm:gap-4">
          {products.map((p) => (
            <div key={p.id} className="shrink-0 text-ink">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
