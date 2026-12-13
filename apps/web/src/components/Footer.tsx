import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import Logo from "./Logo";
import { getCategories } from "@/lib/catalog";
import { site } from "@/lib/site";

const companyLinks = [
  { name: "About Us", href: "/about-us" },
  { name: "Contact Us", href: "/contact" },
  { name: "FAQ", href: "/faq" },
  { name: "My Account", href: "/my-account" },
];

const policyLinks = [
  { name: "Privacy Policy", href: "/privacy-policy" },
  { name: "Terms & Conditions", href: "/terms-and-conditions" },
  { name: "Return & Refund Policy", href: "/return-refund-policy" },
  { name: "Delivery Policy", href: "/delivery-policy" },
];

// lucide-react has no brand icons, so these are small inline SVGs.
const socials = [
  {
    name: "Facebook",
    href: site.social.facebook,
    path: "M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8Z",
  },
  {
    name: "Instagram",
    href: site.social.instagram,
    path: "M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2Zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm4.8-8.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM12 3c-2.4 0-2.7 0-3.7.1-2.8.1-4.6 1.9-4.7 4.7C3.5 8.8 3.5 9.1 3.5 12s0 3.2.1 4.2c.1 2.8 1.9 4.6 4.7 4.7 1 .1 1.3.1 3.7.1s2.7 0 3.7-.1c2.8-.1 4.6-1.9 4.7-4.7.1-1 .1-1.3.1-4.2s0-3.2-.1-4.2C20.3 5 18.5 3.2 15.7 3.1 14.7 3 14.4 3 12 3Z",
  },
  {
    name: "YouTube",
    href: site.social.youtube,
    path: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.7 2 12 2 12s0 3.3.4 4.8a2.5 2.5 0 0 0 1.8 1.8c1.5.4 7.8.4 7.8.4s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.5.4-4.8.4-4.8s0-3.3-.4-4.8ZM10 15V9l5.2 3L10 15Z",
  },
];

function LinkColumn({ title, links }: { title: string; links: { name: string; href: string }[] }) {
  return (
    <div>
      <h4 className="mb-4 text-sm font-bold text-white">{title}</h4>
      <ul className="space-y-2.5 text-sm text-white/60">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover:text-brand">
              {l.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function Footer() {
  const categories = await getCategories();
  return (
    <footer className="bg-ink text-white/80">
      <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Logo variant="light" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">{site.description}</p>
          <div className="mt-5 flex gap-3">
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                aria-label={s.name}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-brand"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                  <path d={s.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <LinkColumn title="Company" links={companyLinks} />
        <LinkColumn title="Policies" links={policyLinks} />
        <LinkColumn
          title="Categories"
          links={categories.map((c) => ({ name: c.name, href: `/shop?category=${c.slug}` }))}
        />

        <div>
          <h4 className="mb-4 text-sm font-bold text-white">Contact</h4>
          <ul className="space-y-3 text-sm text-white/60">
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0" />
              {site.contact.address}
            </li>
            <li>
              <a href={site.contact.phoneHref} className="flex items-center gap-2 hover:text-brand">
                <Phone size={16} className="shrink-0" />
                {site.contact.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.contact.email}`} className="flex items-center gap-2 break-all hover:text-brand">
                <Mail size={16} className="shrink-0" />
                {site.contact.email}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Clock size={16} className="mt-0.5 shrink-0" />
              {site.contact.hours}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span>We accept:</span>
            <span className="rounded-md border border-white/20 px-2 py-1 font-semibold text-white/80">
              Cash on Delivery
            </span>
            {site.payments.mobile
              .filter((m) => m.available)
              .map((m) => (
                <span key={m.id} className="rounded-md border border-white/20 px-2 py-1 font-semibold text-white/80">
                  {m.label}
                </span>
              ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
