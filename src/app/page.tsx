import HeroShowcase from "@/components/HeroShowcase";
import CategoryStripSection from "@/components/CategoryStripSection";
import CollectionSection from "@/components/CollectionSection";
import LookbookSection from "@/components/LookbookSection";
import AtelierCraftSection from "@/components/AtelierCraftSection";
import SocialProofSection from "@/components/SocialProofSection";
import BespokeConciergeSection from "@/components/BespokeConciergeSection";
import NewsletterBand from "@/components/NewsletterBand";

export default function HomePage() {
  return (
    <main className="w-full max-w-full overflow-x-hidden">
      {/* 2. Above-the-Fold Hero */}
      <HeroShowcase />
      {/* 3. Category / Collection Strip (4 Conceptual Craft Monoliths) */}
      <CategoryStripSection />
      {/* 4. Featured Products (Strictly 8 Bestsellers with Angle Hover, Swatches & Quick Add) */}
      <CollectionSection />
      {/* 5. Editorial Lookbook ("Shop the Look" with Interactive Craft Hotspots) */}
      <LookbookSection compact />
      {/* 6. Brand Story & Craftsmanship Proof (GSM Specs + 4 Trust Pillars) */}
      <AtelierCraftSection />
      {/* 7. Social Proof & Community UGC (Real Body Sizes, Heights, Press Ribbon) */}
      <SocialProofSection />
      {/* Bespoke Custom Measurements & Styling Request */}
      <BespokeConciergeSection />
      {/* 8. Inline Early Drop & Newsletter Capture */}
      <NewsletterBand />
    </main>
  );
}
