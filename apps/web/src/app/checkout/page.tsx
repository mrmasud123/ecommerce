import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/product/Breadcrumb";
import CheckoutForm from "@/components/cart/CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-gray-50 pb-10">
        <div className="container-x pt-5">
          <Breadcrumb trail={[{ label: "Cart", href: "/cart" }]} current="Checkout" />
          <h1 className="mt-3 text-2xl font-extrabold text-ink sm:text-3xl">Checkout</h1>
        </div>
        <section className="container-x py-6">
          <CheckoutForm />
        </section>
      </main>
      <Footer />
    </>
  );
}
