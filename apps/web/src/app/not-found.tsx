import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="container-x flex flex-1 flex-col items-center justify-center py-20 text-center">
        <p className="text-6xl font-extrabold text-brand">404</p>
        <h1 className="mt-4 text-2xl font-bold text-ink">Page not found</h1>
        <p className="mt-2 max-w-md text-sm text-muted">
          The page or product you are looking for is not available. It may have been moved or is no longer sold.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-dark">
            Browse Products
          </Link>
          <Link href="/" className="rounded-full border border-line px-6 py-3 text-sm font-semibold text-ink hover:bg-surface">
            Go Home
          </Link>
        </div>
      </main>
      <Footer />
      <MobileBottomNav />
    </>
  );
}
