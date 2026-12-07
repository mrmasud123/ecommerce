import type { Metadata } from "next";
import Link from "next/link";
import PageShell, { DraftNotice, Prose } from "@/components/content/PageShell";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <PageShell title="Terms & Conditions" intro={`The rules for using ${site.name} and buying from us.`}>
      <DraftNotice />
      <Prose>
        <h2>Using this website</h2>
        <p>
          By using this website or placing an order, you agree to these terms. Please give correct information when
          ordering so we can deliver to you.
        </p>

        <h2>Prices and products</h2>
        <ul>
          <li>All prices are in Bangladeshi Taka (৳). Delivery charges are added at checkout.</li>
          <li>Product photos are for illustration; colours may look slightly different on your screen.</li>
          <li>We may correct pricing mistakes and cancel orders placed at an obviously wrong price.</li>
        </ul>

        <h2>Orders</h2>
        <ul>
          <li>An order is final after our team confirms it by phone.</li>
          <li>We may cancel orders if a product is out of stock or the order cannot be confirmed.</li>
          <li>You can cancel before the order is shipped by calling us.</li>
        </ul>

        <h2>Payment</h2>
        <p>We currently accept Cash on Delivery. Online payment options will be added later.</p>

        <h2>Delivery and returns</h2>
        <p>
          See our <Link href="/delivery-policy">Delivery Policy</Link> and{" "}
          <Link href="/return-refund-policy">Return &amp; Refund Policy</Link>.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about these terms? Call <a href={site.contact.phoneHref}>{site.contact.phone}</a>.
        </p>
      </Prose>
    </PageShell>
  );
}
