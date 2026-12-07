import Header from "../Header";
import Footer from "../Footer";
import MobileBottomNav from "../MobileBottomNav";
import Breadcrumb from "../product/Breadcrumb";

// Shared layout for About, Contact, FAQ and policy pages.
export default function PageShell({
  title,
  intro,
  updated,
  children,
}: {
  title: string;
  intro?: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="bg-brand-light/60">
          <div className="container-x py-10 sm:py-14">
            <Breadcrumb current={title} />
            <h1 className="mt-3 text-2xl font-extrabold text-ink sm:text-4xl">{title}</h1>
            {intro && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">{intro}</p>}
            {updated && <p className="mt-2 text-xs text-muted">Last updated: {updated}</p>}
          </div>
        </section>
        <div className="container-x py-10 sm:py-14">{children}</div>
      </main>
      <Footer />
      <MobileBottomNav />
    </>
  );
}

// Readable long-form text for policy pages.
export function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-muted sm:text-base [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-1.5 [&_a]:font-medium [&_a]:text-brand [&_strong]:text-ink">
      {children}
    </div>
  );
}

// Shown on draft legal pages until the client's final text is in place.
export function DraftNotice() {
  return (
    <p className="mb-6 max-w-3xl rounded-lg bg-amber-50 px-4 py-3 text-xs text-amber-800">
      {/* TODO: client — review this text (ideally with a lawyer), then remove this notice. */}
      Draft policy — to be reviewed by Alimon Express before launch.
    </p>
  );
}
