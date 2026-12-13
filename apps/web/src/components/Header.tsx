"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ShoppingCart, User, Phone, Menu, X, Banknote, Truck } from "lucide-react";
import NavLink from "./NavLink";
import Logo from "./Logo";
import { useCart } from "./cart/CartProvider";
import { useCategories } from "@/components/CatalogProvider";
import { site } from "@/lib/site";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "About Us", href: "/about-us" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

// Plain GET form: submitting goes to /shop?q=... , so search works even before JavaScript loads.
function SearchForm({ className = "" }: { className?: string }) {
  return (
    <form action="/shop" role="search" className={`flex items-center rounded-full border border-line bg-white px-4 py-2.5 ${className}`}>
      <input
        type="search"
        name="q"
        placeholder="Search for products"
        aria-label="Search for products"
        className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
      />
      <button type="submit" aria-label="Search" className="shrink-0 text-muted hover:text-brand">
        <Search size={18} />
      </button>
    </form>
  );
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { count } = useCart();
  const categories = useCategories();

  return (
    <header className="sticky top-0 z-50 bg-surface shadow-sm">
      {/* Top bar */}
      <div className="bg-ink text-white">
        <div className="container-x flex h-9 items-center justify-between gap-4 text-xs">
          <p className="flex items-center gap-1.5 truncate">
            <Banknote size={14} className="shrink-0 text-accent" />
            Cash on Delivery all over Bangladesh
          </p>
          <div className="hidden items-center gap-5 sm:flex">
            <span className="flex items-center gap-1.5">
              <Truck size={13} /> Inside Dhaka {site.delivery.insideDhaka.time}
            </span>
            <a href={site.contact.phoneHref} className="flex items-center gap-1.5 hover:text-accent">
              <Phone size={12} /> {site.contact.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main row */}
      <div className="container-x flex h-16 items-center justify-between gap-4 md:h-20">
        <div className="flex items-center gap-3">
          <button className="text-ink md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={24} />
          </button>
          <Logo />
        </div>

        <SearchForm className="hidden max-w-xl flex-1 md:flex" />

        <div className="flex items-center gap-4">
          <button
            aria-label="Search"
            onClick={() => setSearchOpen((v) => !v)}
            className="text-ink hover:text-brand md:hidden"
          >
            {searchOpen ? <X size={22} /> : <Search size={22} />}
          </button>
          <Link href="/my-account" className="flex items-center gap-2 text-sm font-medium text-ink hover:text-brand">
            <User size={21} />
            <span className="hidden lg:inline">Account</span>
          </Link>
          <Link href="/cart" className="relative text-ink hover:text-brand" aria-label={`Cart, ${count} items`}>
            <ShoppingCart size={22} />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile search */}
      {searchOpen && (
        <div className="container-x pb-3 md:hidden">
          <SearchForm />
        </div>
      )}

      {/* Nav row */}
      <nav className="hidden border-t border-line md:block">
        <div className="container-x flex h-12 items-center gap-8 text-sm font-medium text-ink">
          {navLinks.map((link) => (
            <NavLink href={link.href} key={link.label}>
              {link.label}
            </NavLink>
          ))}
          <span className="ml-auto text-xs text-muted">
            Need help? Call{" "}
            <a href={site.contact.phoneHref} className="font-semibold text-brand">
              {site.contact.phone}
            </a>
          </span>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 max-w-[85%] overflow-y-auto bg-white p-5">
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X size={22} />
              </button>
            </div>
            <ul className="space-y-1 text-sm font-medium text-ink">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} onClick={() => setMobileOpen(false)} className="block rounded-lg px-2 py-2 hover:bg-brand-light">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mb-2 mt-6 px-2 text-xs font-bold uppercase tracking-wide text-muted">Categories</p>
            <ul className="space-y-1 text-sm text-ink">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/shop?category=${c.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-2 py-2 hover:bg-brand-light"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}
