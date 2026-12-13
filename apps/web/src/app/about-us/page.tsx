import type { Metadata } from "next";
import Link from "next/link";
import { Banknote, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import PageShell from "@/components/content/PageShell";
import { getCategories } from "@/lib/catalog";
import { categoryStyle } from "@/lib/category-style";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About Us" };

const promises = [
  { icon: ShieldCheck, title: "Quality checked", desc: "We pick useful, well-made products and check them before they ship." },
  { icon: Banknote, title: "Cash on Delivery", desc: "Pay when the product reaches your door, anywhere in Bangladesh." },
  { icon: Truck, title: "Delivery all over Bangladesh", desc: `${site.delivery.insideDhaka.time} inside Dhaka, ${site.delivery.outsideDhaka.time} outside Dhaka.` },
  { icon: RotateCcw, title: `${site.returns.days}-day easy return`, desc: "Damaged, faulty or wrong item? We will replace it or refund you." },
];

export default async function AboutPage() {
  const categories = await getCategories();
  return (
    <PageShell
      title="About Us"
      intro={`${site.name} brings smart, practical products for everyday life to customers all over Bangladesh.`}
    >
      {/* TODO: client — replace with the real story of Alimon Express. */}
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-4 text-sm leading-relaxed text-muted sm:text-base">
          <h2 className="text-xl font-bold text-ink">Who we are</h2>
          <p>
            {site.name} is an online store based in Bangladesh. We find products that make daily life easier — for
            your kitchen, your home, your work and the people you care about — and deliver them to your door.
          </p>
          <p>
            We keep things simple: clear prices in Taka, honest product descriptions, Cash on Delivery, and a support
            team you can call when you need help.
          </p>
        </div>
        <div>
          <h2 className="text-xl font-bold text-ink">What we sell</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {categories.map((c) => {
              const s = categoryStyle(c.slug);
              return (
                <Link
                  key={c.slug}
                  href={`/shop?category=${c.slug}`}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-line p-4 text-center text-xs font-semibold text-ink hover:border-brand"
                >
                  <span className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${s.tile}`}>
                    <s.icon size={20} className={s.iconColor} />
                  </span>
                  {c.name}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <h2 className="mt-14 text-xl font-bold text-ink">Our promise</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {promises.map((p) => (
          <div key={p.title} className="rounded-2xl border border-line p-5">
            <p.icon size={22} className="text-brand" />
            <h3 className="mt-3 font-semibold text-ink">{p.title}</h3>
            <p className="mt-1 text-sm text-muted">{p.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 flex flex-col items-start gap-4 rounded-2xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="text-lg font-bold">Have a question?</h2>
          <p className="mt-1 text-sm text-white/60">Our team is here {site.contact.hours}.</p>
        </div>
        <Link href="/contact" className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-dark">
          Contact Us
        </Link>
      </div>
    </PageShell>
  );
}
