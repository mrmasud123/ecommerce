"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { adminLogoutAction } from "@/app/actions/auth";
import { navLinks } from "@/lib/nav";

export default function Sidebar({ admin }: { admin: { name: string; email: string } }) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-white p-4 md:flex">
      <Link href="/" className="mb-8 flex items-center gap-2 px-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-black text-white">
          M
        </span>
        <span className="font-extrabold">Admin</span>
      </Link>

      <nav className="space-y-1">
        {navLinks.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active ? "bg-ink text-white" : "text-muted hover:bg-brand-light hover:text-ink"
              }`}
            >
              <Icon size={16} className={active ? "text-brand" : ""} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-line pt-4">
        <div className="px-2">
          <p className="truncate text-sm font-semibold">{admin.name}</p>
          <p className="truncate text-xs text-muted">{admin.email}</p>
        </div>
        <form action={adminLogoutAction} className="mt-3">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-500 transition-colors hover:bg-rose-50"
          >
            <LogOut size={16} />
            Log out
          </button>
        </form>
      </div>
    </aside>
  );
}
