import type { Metadata } from "next";
import PageShell, { DraftNotice, Prose } from "@/components/content/PageShell";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <PageShell title="Privacy Policy" intro={`How ${site.name} collects and uses your information.`}>
      <DraftNotice />
      <Prose>
        <h2>Information we collect</h2>
        <ul>
          <li>Your name, mobile number, email and delivery address when you order or create an account.</li>
          <li>Your order history.</li>
          <li>Basic technical data such as browser type, used to keep the website working.</li>
        </ul>

        <h2>How we use it</h2>
        <ul>
          <li>To confirm, deliver and support your orders.</li>
          <li>To contact you about your order or account.</li>
          <li>To send offers, only if you subscribe. You can unsubscribe any time.</li>
        </ul>

        <h2>Sharing</h2>
        <p>
          We share your name, phone number and address only with the courier delivering your order. We do not sell
          your personal information.
        </p>

        <h2>Security</h2>
        <p>Passwords are stored encrypted, and account sessions use secure cookies.</p>

        <h2>Your choices</h2>
        <p>
          You can ask us to update or delete your information by contacting{" "}
          <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.
        </p>
      </Prose>
    </PageShell>
  );
}
