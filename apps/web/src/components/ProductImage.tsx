import Image from "next/image";
import type { CategorySlug } from "@/lib/data";
import { categoryStyle } from "@/lib/category-style";

// Photos on this computer (the API's uploads in development) can't go through Next's image
// optimizer, which refuses local addresses, so the browser loads them directly.
function isLocal(src: string) {
  try {
    const { hostname } = new URL(src);
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  } catch {
    return false;
  }
}

// Shows the product photo, or a clean category placeholder until a real photo is added.
export default function ProductImage({
  src,
  alt,
  category,
  className = "",
  iconSize = 40,
  sizes = "(max-width: 640px) 50vw, 280px",
  priority = false,
}: {
  src?: string;
  alt: string;
  category: CategorySlug;
  className?: string;
  iconSize?: number;
  sizes?: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <div className={`relative overflow-hidden bg-gray-50 ${className}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={priority}
          unoptimized={isLocal(src)}
          className="object-cover"
        />
      </div>
    );
  }

  const { icon: Icon, tile, iconColor } = categoryStyle(category);
  return (
    <div
      role="img"
      aria-label={alt}
      className={`flex items-center justify-center bg-gradient-to-br ${tile} ${className}`}
    >
      <Icon size={iconSize} strokeWidth={1.5} className={`${iconColor} opacity-80`} />
    </div>
  );
}
