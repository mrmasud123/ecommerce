import { Banknote, Truck, RotateCcw, Headphones } from "lucide-react";
import { site } from "@/lib/site";
import { formatBDT } from "@/lib/format";

const features = [
  { icon: Banknote, title: "Cash on Delivery", desc: "Pay when you receive your order" },
  {
    icon: Truck,
    title: "Delivery all over Bangladesh",
    desc: `Inside Dhaka ${formatBDT(site.delivery.insideDhaka.charge)}, outside ${formatBDT(site.delivery.outsideDhaka.charge)}`,
  },
  { icon: RotateCcw, title: `${site.returns.days}-Day Easy Return`, desc: "Hassle-free returns on eligible items" },
  { icon: Headphones, title: "Customer Support", desc: site.contact.hours },
];

export default function FeatureStrip() {
  return (
    <section className="container-x py-8">
      <div className="grid grid-cols-1 gap-4 rounded-2xl bg-surface p-5 shadow-sm min-[420px]:grid-cols-2 sm:p-6 lg:grid-cols-4">
        {features.map((f) => (
          <div key={f.title} className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-light text-brand">
              <f.icon size={20} />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">{f.title}</p>
              <p className="mt-0.5 text-xs leading-snug text-muted">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
