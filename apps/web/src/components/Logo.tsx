import Link from "next/link";
import { site } from "@/lib/site";

// Text logo until the client's logo file arrives (TODO: client — replace with the real logo).
export default function Logo({ variant = "dark" }: { variant?: "dark" | "light" }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={`${site.name} home`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-lg font-black text-white">
        A
      </span>
      <span className={`leading-none ${variant === "light" ? "text-white" : "text-ink"}`}>
        <span className="block text-lg font-extrabold tracking-tight">Alimon</span>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.3em] text-brand">Express</span>
      </span>
    </Link>
  );
}
