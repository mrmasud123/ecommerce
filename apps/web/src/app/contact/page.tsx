import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import PageShell from "@/components/content/PageShell";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact Us" };

export default function ContactPage() {
  const { contact } = site;
  const whatsappDigits = contact.whatsapp.replace(/\D/g, "");

  const cards = [
    { icon: Phone, title: "Call us", value: contact.phone, href: contact.phoneHref },
    { icon: MessageCircle, title: "WhatsApp", value: contact.whatsapp, href: `https://wa.me/${whatsappDigits}` },
    { icon: Mail, title: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { icon: MapPin, title: "Address", value: contact.address },
    { icon: Clock, title: "Support hours", value: contact.hours },
  ];

  return (
    <PageShell title="Contact Us" intro="Questions about a product or your order? Call, message or email us — we are happy to help.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const body = (
            <>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-light text-brand">
                <c.icon size={20} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink">{c.title}</span>
                <span className="mt-0.5 block break-words text-sm text-muted">{c.value}</span>
              </span>
            </>
          );
          return c.href ? (
            <a key={c.title} href={c.href} className="flex gap-4 rounded-2xl border border-line p-5 transition hover:border-brand">
              {body}
            </a>
          ) : (
            <div key={c.title} className="flex gap-4 rounded-2xl border border-line p-5">
              {body}
            </div>
          );
        })}
      </div>

      <div className="mt-10 max-w-3xl rounded-2xl bg-surface p-6 text-sm text-muted">
        <h2 className="font-bold text-ink">About an order?</h2>
        <p className="mt-2">
          Please keep your order number and the mobile number you ordered with ready. You can also read our{" "}
          <Link href="/faq" className="font-medium text-brand">FAQ</Link>,{" "}
          <Link href="/delivery-policy" className="font-medium text-brand">Delivery Policy</Link> and{" "}
          <Link href="/return-refund-policy" className="font-medium text-brand">Return &amp; Refund Policy</Link>.
        </p>
      </div>
    </PageShell>
  );
}
