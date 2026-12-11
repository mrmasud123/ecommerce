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
import { homeSections, productsInSection, type HomeSection } from "@/lib/data";

// Each product belongs to exactly one homepage section, so nothing is shown twice.
function section(id: HomeSection) {
  const meta = homeSections.find((s) => s.id === id)!;
  return { title: meta.title, subtitle: meta.subtitle, products: productsInSection(id) };
}

export default function Home() {
  return (
    <>
      <Header />

      <main className="flex-1 pb-4">
        {/* Hero is above the fold, so it animates on first paint, not on scroll */}
        <Reveal>
          <HeroSlider />
        </Reveal>

        <Reveal>
          <CategoryRail />
        </Reveal>



        <Reveal>
          <ProductRail {...section("featured")} draggable />
        </Reveal>

        <Reveal>
          <ProductRail {...section("best-sellers")} draggable />
        </Reveal>

        <Reveal>
          <ProductRail {...section("trending")} draggable />
        </Reveal>


        <Reveal>
          <ProductRail {...section("new-arrivals")} viewAllHref="/shop?sort=newest" draggable />
        </Reveal>
        <Reveal>
          <FeatureStrip />
        </Reveal>

        <Reveal>
          <SpecialOffers {...section("special-offers")} />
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
