import { CookingPot, Gift, Package, Shirt, Smartphone, Sofa, Sparkles, type LucideIcon } from "lucide-react";

type CategoryStyle = { icon: LucideIcon; tile: string; iconColor: string };

// Icon and soft colours per category, used for category tiles and image placeholders.
const styles: Record<string, CategoryStyle> = {
  "home-kitchen": { icon: CookingPot, tile: "from-amber-100 to-orange-50", iconColor: "text-amber-600" },
  "smart-gadgets": { icon: Smartphone, tile: "from-sky-100 to-indigo-50", iconColor: "text-sky-600" },
  "home-lifestyle": { icon: Sofa, tile: "from-emerald-100 to-teal-50", iconColor: "text-emerald-600" },
  "fashion-accessories": { icon: Shirt, tile: "from-rose-100 to-pink-50", iconColor: "text-rose-500" },
  "personal-care": { icon: Sparkles, tile: "from-violet-100 to-fuchsia-50", iconColor: "text-violet-500" },
  "gift-utility": { icon: Gift, tile: "from-lime-100 to-yellow-50", iconColor: "text-lime-700" },
};

// Categories added later in the admin panel get this neutral style
const fallback: CategoryStyle = { icon: Package, tile: "from-gray-100 to-slate-50", iconColor: "text-gray-500" };

export function categoryStyle(slug: string): CategoryStyle {
  return styles[slug] ?? fallback;
}
