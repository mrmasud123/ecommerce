import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import FeatureStrip from "@/components/FeatureStrip";
import ProductRail from "@/components/ProductRail";
import Newsletter from "@/components/Newsletter";
import Reveal from "@/components/Reveal";
import Breadcrumb from "@/components/product/Breadcrumb";
import ProductGallery from "@/components/product/ProductGallery";
import ProductInfo from "@/components/product/ProductInfo";
import ProductTabs from "@/components/product/ProductTabs";
import { getCategory, getProduct, products, relatedProducts } from "@/lib/data";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product not found" };
  return { title: product.name, description: product.description };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const related = relatedProducts(product, 8);

  return (
    <>
      <Header />

      <main className="flex-1 pb-4">
        <div className="container-x pt-5">
          <Breadcrumb
            trail={[
              { label: "Shop", href: "/shop" },
              ...(category ? [{ label: category.name, href: `/shop?category=${category.slug}` }] : []),
            ]}
            current={product.name}
          />
        </div>

        <section className="container-x grid gap-8 py-6 lg:grid-cols-2 lg:gap-14">
          <ProductGallery product={product} />
          <ProductInfo product={product} />
        </section>

        <Reveal>
          <FeatureStrip />
        </Reveal>

        <Reveal>
          <section className="container-x py-6">
            <ProductTabs product={product} />
          </section>
        </Reveal>

        {related.length > 0 && (
          <Reveal>
            <ProductRail title="Related Products" subtitle="You may also like" products={related} draggable />
          </Reveal>
        )}
      </main>

      <Newsletter />
      <Footer />
      <MobileBottomNav />
    </>
  );
}
