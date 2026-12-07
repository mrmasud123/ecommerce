import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import PageShell from "@/components/content/PageShell";
import { formatBDT } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "FAQ" };

const { insideDhaka, outsideDhaka } = site.delivery;

const faqs: { q: string; a: React.ReactNode }[] = [
  {
    q: "How do I place an order?",
    a: "Add products to your cart, go to checkout, fill in your name, mobile number and address, and press Place Order. Our team will call you to confirm.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "Cash on Delivery all over Bangladesh. You pay the delivery person when the product arrives. bKash, Nagad and Rocket are coming soon.",
  },
  {
    q: "How much is the delivery charge?",
    a: `${insideDhaka.label}: ${formatBDT(insideDhaka.charge)}. ${outsideDhaka.label}: ${formatBDT(outsideDhaka.charge)}.`,
  },
  {
    q: "How long does delivery take?",
    a: `${insideDhaka.label}: ${insideDhaka.time}. ${outsideDhaka.label}: ${outsideDhaka.time}.`,
  },
  {
    q: "Can I check the product before paying?",
    a: "Yes. Please check the product in front of the delivery person. If it is damaged or wrong, you can refuse it.",
  },
  {
    q: "What if I receive a damaged or wrong product?",
    a: (
      <>
        Contact us within {site.returns.days} days of delivery and we will replace it or refund you. See the{" "}
        <Link href="/return-refund-policy" className="font-medium text-brand">Return &amp; Refund Policy</Link>.
      </>
    ),
  },
  {
    q: "Can I cancel my order?",
    a: "Yes, call us before the order is shipped and we will cancel it.",
  },
  {
    q: "Do I need an account to order?",
    a: "No. You can order as a guest. An account lets you see your order history and save your address.",
  },
];

export default function FaqPage() {
  return (
    <PageShell title="Frequently Asked Questions" intro="Quick answers about ordering, payment, delivery and returns.">
      <div className="max-w-3xl space-y-3">
        {faqs.map((f) => (
          <details key={f.q} className="group rounded-2xl border border-line bg-white p-5 open:border-brand">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-3 text-sm leading-relaxed text-muted">{f.a}</div>
          </details>
        ))}
      </div>
      <p className="mt-10 text-sm text-muted">
        Still have a question?{" "}
        <Link href="/contact" className="font-medium text-brand">
          Contact us
        </Link>{" "}
        or call{" "}
        <a href={site.contact.phoneHref} className="font-medium text-brand">
          {site.contact.phone}
        </a>
        .
      </p>
    </PageShell>
  );
}
