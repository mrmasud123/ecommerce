import type { Metadata } from "next";
import PageShell, { DraftNotice, Prose } from "@/components/content/PageShell";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Return & Refund Policy" };

export default function ReturnPolicyPage() {
  const days = site.returns.days;
  return (
    <PageShell title="Return & Refund Policy" intro={`You can return eligible products within ${days} days of delivery.`}>
      <DraftNotice />
      <Prose>
        <h2>When you can return a product</h2>
        <ul>
          <li>The product is damaged, broken or faulty when it arrives.</li>
          <li>You received a different product, size or colour from what you ordered.</li>
          <li>Parts or accessories listed in the description are missing.</li>
        </ul>

        <h2>Conditions</h2>
        <ul>
          <li>Tell us within {days} days of delivery.</li>
          <li>The product must be unused, with its original box, tags and accessories.</li>
          <li>Please keep a photo or video of the product as you received it — it helps us solve the problem faster.</li>
        </ul>

        <h2>Items that cannot be returned</h2>
        <ul>
          <li>Personal care items that have been opened or used, for hygiene reasons.</li>
          <li>Products damaged by misuse after delivery.</li>
          <li>Change-of-mind returns, unless stated on the product page.</li>
        </ul>

        <h2>How to return</h2>
        <ul>
          <li>
            Call <a href={site.contact.phoneHref}>{site.contact.phone}</a> or email{" "}
            <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> with your order number.
          </li>
          <li>We will arrange a pickup or tell you where to send the product.</li>
          <li>When we receive and check it, we will send a replacement or a refund.</li>
        </ul>

        <h2>Refunds</h2>
        <p>
          Approved refunds are sent by bKash, Nagad or bank transfer within 7 working days after we receive the
          returned product. If the return is our mistake, we also refund the delivery charge.
        </p>
      </Prose>
    </PageShell>
  );
}
