import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/product/Breadcrumb";
import CartView from "@/components/cart/CartView";
import MobileBottomNav from "@/components/MobileBottomNav";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-gray-50 pb-10">
        <div className="container-x pt-5">
          <Breadcrumb current="Cart" />
          <h1 className="mt-3 text-2xl font-extrabold text-ink sm:text-3xl">Shopping Cart</h1>
        </div>
        <section className="container-x py-6">
          <CartView />
        </section>
      </main>
      <Footer />
      <MobileBottomNav />
    </>
  );
}
