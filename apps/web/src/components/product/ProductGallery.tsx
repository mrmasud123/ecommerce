import ProductImage from "../ProductImage";
import type { Product } from "@/lib/data";
import { discountPercent } from "@/lib/format";

// One image per product for now. When the admin supports multiple images,
// add thumbnails here.
export default function ProductGallery({ product }: { product: Product }) {
  const discount = discountPercent(product.price, product.regularPrice);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="absolute left-3 top-3 z-10 flex gap-2">
        {discount && <span className="rounded-full bg-sale px-2.5 py-1 text-[11px] font-semibold text-white">-{discount}%</span>}
        {product.isNew && <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-white">New</span>}
      </div>
      <ProductImage
        src={product.image}
        alt={product.name}
        category={product.category}
        className="aspect-square w-full"
        iconSize={110}
        sizes="(min-width: 1024px) 50vw, 100vw"
        priority
      />
    </div>
  );
}
