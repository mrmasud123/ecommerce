import Header from "@/components/Header";
import HeroSlider from "@/components/HeroSlider";
import FeatureStrip from "@/components/FeatureStrip";
import CategoryRail from "@/components/CategoryRail";
import ProductRail from "@/components/ProductRail";
import SpecialOffers from "@/components/SpecialOffers";
import Newsletter from "@/components/Newsletter";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import Reveal from "@/components/Reveal";
import { homeSections, type HomeSection } from "@/lib/data";
import { getHeroSlides, getSectionProducts } from "@/lib/catalog";

// Products for one home page row, from the API (see SECTION_QUERY in lib/catalog.ts)
async function loadSection(id: HomeSection) {
  const meta = homeSections.find((s) => s.id === id)!;
  return { title: meta.title, subtitle: meta.subtitle, products: await getSectionProducts(id) };
}

export default async function Home() {
  const [heroSlides, [featured, bestSellers, trending, newArrivals, offers]] = await Promise.all([
    getHeroSlides(),
    Promise.all((["featured", "best-sellers", "trending", "new-arrivals", "special-offers"] as const).map(loadSection)),
  ]);

  return (
    <>
      <Header />

      <main className="flex-1 pb-4">
        {/* Hero is above the fold, so it animates on first paint, not on scroll */}
        {heroSlides.length > 0 && (
          <Reveal>
            <HeroSlider slides={heroSlides} />
          </Reveal>
        )}

        <Reveal>
          <CategoryRail />
        </Reveal>



        <Reveal>
          {featured.products.length > 0 && <ProductRail {...featured} draggable />}
        </Reveal>

        <Reveal>
          {bestSellers.products.length > 0 && <ProductRail {...bestSellers} draggable />}
        </Reveal>

        <Reveal>
          {trending.products.length > 0 && <ProductRail {...trending} draggable />}
        </Reveal>


        <Reveal>
          {newArrivals.products.length > 0 && (
            <ProductRail {...newArrivals} viewAllHref="/shop?sort=newest" draggable />
          )}
        </Reveal>
        <Reveal>
          <FeatureStrip />
        </Reveal>

        <Reveal>
          {offers.products.length > 0 && <SpecialOffers {...offers} />}
        </Reveal>
      </main>

      <Reveal>
        <Newsletter />
        <Footer />
      </Reveal>

      <MobileBottomNav />
    </>
  );
}
