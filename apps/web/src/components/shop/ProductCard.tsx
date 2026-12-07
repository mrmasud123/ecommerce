"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import ProductImage from "../ProductImage";
import AddToCartButton from "../cart/AddToCartButton";
import { getCategory, type Product } from "@/lib/data";
import { discountPercent, formatBDT } from "@/lib/format";

export const cardVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

function Badges({ product }: { product: Product }) {
  const discount = discountPercent(product.price, product.regularPrice);
  return (
    <div className="absolute left-3 top-3 flex flex-col items-start gap-1">
      {discount && <span className="rounded-full bg-sale px-2.5 py-1 text-[10px] font-bold text-white">-{discount}%</span>}
      {product.isNew && <span className="rounded-full bg-brand px-2.5 py-1 text-[10px] font-bold text-white">New</span>}
      {product.stock <= 0 && (
        <span className="rounded-full bg-ink/70 px-2.5 py-1 text-[10px] font-bold text-white">Out of Stock</span>
      )}
    </div>
  );
}

function Price({ product }: { product: Product }) {
  const discount = discountPercent(product.price, product.regularPrice);
  return (
    <div className="flex flex-wrap items-baseline gap-x-1.5">
      <span className="text-sm font-bold text-ink sm:text-base">{formatBDT(product.price)}</span>
      {discount && <span className="text-xs text-gray-400 line-through">{formatBDT(product.regularPrice!)}</span>}
    </div>
  );
}

export default function ProductCard({ product, view = "grid" }: { product: Product; view?: "grid" | "list" }) {
  const href = `/shop/${product.slug}`;
  const category = getCategory(product.category)?.name;

  if (view === "list") {
    return (
      <motion.div
        variants={cardVariants}
        className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-3 transition-shadow hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.15)]"
      >
        <Link href={href} className="relative block shrink-0 overflow-hidden rounded-xl">
          <ProductImage src={product.image} alt={product.name} category={product.category} className="h-28 w-28 sm:h-32 sm:w-32" sizes="128px" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium text-gray-400">{category}</p>
            <h3 className="mt-0.5 line-clamp-2 font-semibold text-ink">
              <Link href={href} className="hover:text-brand">{product.name}</Link>
            </h3>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <Price product={product} />
            <AddToCartButton product={product} className="w-auto px-5" />
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={cardVariants}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition-shadow hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.15)]"
    >
      <Link href={href} className="relative block overflow-hidden">
        <ProductImage
          src={product.image}
          alt={product.name}
          category={product.category}
          className="aspect-square w-full transition-transform duration-500 group-hover:scale-105"
          iconSize={48}
        />
        <Badges product={product} />
      </Link>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-[11px] font-medium text-gray-400">{category}</p>
        <h3 className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-tight text-ink">
          <Link href={href} className="hover:text-brand">{product.name}</Link>
        </h3>
        <div className="mt-auto pt-2">
          <Price product={product} />
          <AddToCartButton product={product} className="mt-2.5" />
        </div>
      </div>
    </motion.div>
  );
}
