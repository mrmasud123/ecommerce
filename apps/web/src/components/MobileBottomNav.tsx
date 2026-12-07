"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingCart, User } from "lucide-react";
import { useCart } from "./cart/CartProvider";

const items = [
  { label: "Home", icon: Home, href: "/" },
  { label: "Shop", icon: LayoutGrid, href: "/shop" },
  { label: "Cart", icon: ShoppingCart, href: "/cart" },
  { label: "Account", icon: User, href: "/my-account" },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { count } = useCart();

  return (
    <nav className="sticky bottom-0 z-40 flex h-16 items-center justify-around border-t border-line bg-surface md:hidden">
      {items.map(({ label, icon: Icon, href }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={label}
            href={href}
            className={`relative flex flex-col items-center gap-1 text-[10px] font-medium ${active ? "text-brand" : "text-muted"}`}
          >
            <Icon size={20} />
            {label}
            {label === "Cart" && count > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
