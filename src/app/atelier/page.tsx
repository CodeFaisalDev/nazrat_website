import type { Metadata } from "next";
import AtelierCraftSection from "@/components/AtelierCraftSection";
import BespokeConciergeSection from "@/components/BespokeConciergeSection";

export const metadata: Metadata = {
  title: "House Atelier & Bespoke Fit — NAZARAT Couture",
  description:
    "Explore Nazarat master looms, artisanal embroidery craft techniques, and reserve custom sizing or styling appointments.",
};

export default function AtelierPage() {
  return (
    <main className="w-full pt-24 md:pt-28 bg-[#FAF9F6]">
      <AtelierCraftSection compactTop />
      <BespokeConciergeSection />
    </main>
  );
}
