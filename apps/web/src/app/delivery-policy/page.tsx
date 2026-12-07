import type { Metadata } from "next";
import Link from "next/link";
import PageShell, { DraftNotice, Prose } from "@/components/content/PageShell";
import { formatBDT } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Delivery Policy" };

export default function DeliveryPolicyPage() {
  const { insideDhaka, outsideDhaka } = site.delivery;
  return (
    <PageShell title="Delivery Policy" intro="Where we deliver, how much it costs and how long it takes.">
      <DraftNotice />
      <Prose>
        <h2>Delivery areas</h2>
        <p>We deliver to all 64 districts of Bangladesh through our own riders and trusted courier partners.</p>

        <h2>Delivery charges and time</h2>
        <ul>
          <li>
            <strong>{insideDhaka.label}:</strong> {formatBDT(insideDhaka.charge)}, usually {insideDhaka.time}.
          </li>
          <li>
            <strong>{outsideDhaka.label}:</strong> {formatBDT(outsideDhaka.charge)}, usually {outsideDhaka.time}.
          </li>
        </ul>
        <p>
          Delivery times are counted in working days from order confirmation. Public holidays, bad weather or other
          events outside our control can cause delays; we will let you know if that happens.
        </p>

        <h2>Order confirmation</h2>
        <p>
          After you place an order, our team calls the mobile number you gave to confirm it. Orders we cannot confirm
          by phone may be cancelled.
        </p>

        <h2>Receiving your order</h2>
        <ul>
          <li>Pay the delivery person in cash (Cash on Delivery).</li>
          <li>Please check the product in front of the delivery person before paying.</li>
          <li>If the package is damaged or the item is wrong, you can refuse it and contact us.</li>
        </ul>

        <h2>Need help?</h2>
        <p>
          Call <a href={site.contact.phoneHref}>{site.contact.phone}</a> or see our{" "}
          <Link href="/return-refund-policy">Return &amp; Refund Policy</Link>.
        </p>
      </Prose>
    </PageShell>
  );
}
