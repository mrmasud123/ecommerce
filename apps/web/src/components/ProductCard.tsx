import Link from "next/link";
import ProductImage from "./ProductImage";
import AddToCartButton from "./cart/AddToCartButton";
import type { Product } from "@/lib/data";
import { discountPercent, formatBDT } from "@/lib/format";

export default function ProductCard({ product }: { product: Product }) {
  const href = `/shop/${product.slug}`;
  const discount = discountPercent(product.price, product.regularPrice);
  const outOfStock = product.stock <= 0;

  return (
    <div className="group relative flex w-44 shrink-0 flex-col rounded-2xl border border-line bg-surface p-2.5 transition hover:shadow-lg hover:shadow-brand/5 sm:w-60 sm:p-3">
      <Link href={href} draggable={false} className="relative block overflow-hidden rounded-xl">
        <ProductImage
          src={product.image}
          alt={product.name}
          category={product.category}
          className={`aspect-square w-full transition duration-500 group-hover:scale-105 ${outOfStock ? "opacity-60" : ""}`}
        />
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
          {discount && (
            <span className="rounded-full bg-sale px-2 py-0.5 text-[10px] font-bold text-white">-{discount}%</span>
          )}
          {product.isNew && (
            <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">New</span>
          )}
          {outOfStock && (
            <span className="rounded-full bg-ink/70 px-2 py-0.5 text-[10px] font-bold text-white">Out of Stock</span>
          )}
        </div>
      </Link>

      <h3 className="mt-2.5 line-clamp-2 min-h-[2.5rem] text-[13px] font-medium leading-tight text-ink">
        <Link href={href} draggable={false} className="hover:text-brand">
          {product.name}
        </Link>
      </h3>

      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-[15px] font-bold text-ink">{formatBDT(product.price)}</span>
        {discount && <span className="text-[12px] text-muted line-through">{formatBDT(product.regularPrice!)}</span>}
      </div>

      <AddToCartButton product={product} className="mt-2.5" />
    </div>
  );
}
