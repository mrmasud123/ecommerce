import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/product/Breadcrumb";
import CheckoutForm from "@/components/cart/CheckoutForm";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Checkout" };

// Login is optional here: guests can order too.
// A logged-in customer gets their name and email filled in, and the order is saved to their account.
export default async function CheckoutPage() {
  const user = await getCurrentUser();

  return (
    <>
      <Header />
      <main className="flex-1 bg-gray-50 pb-10">
        <div className="container-x pt-5">
          <Breadcrumb trail={[{ label: "Cart", href: "/cart" }]} current="Checkout" />
          <h1 className="mt-3 text-2xl font-extrabold text-ink sm:text-3xl">Checkout</h1>
        </div>
        <section className="container-x py-6">
          <CheckoutForm user={user ? { name: user.name, email: user.email } : null} />
        </section>
      </main>
      <Footer />
    </>
  );
}
