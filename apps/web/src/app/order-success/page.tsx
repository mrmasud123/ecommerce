import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderSuccess from "@/components/cart/OrderSuccess";

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

export default function OrderSuccessPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-gray-50 py-10">
        <div className="container-x">
          <OrderSuccess />
        </div>
      </main>
      <Footer />
    </>
  );
}
