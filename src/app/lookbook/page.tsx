import type { Metadata } from "next";
import LookbookSection from "@/components/LookbookSection";

export const metadata: Metadata = {
  title: "Runway Lookbook — NAZARAT Couture",
  description:
    "Editorial lookbook chapters for sunlit Mehendi gardens, Nikah ivory dawn, and Sangeet candlelight ceremonies.",
};

export default function LookbookPage() {
  return (
    <main className="w-full pt-20 md:pt-24 bg-[#ECEBE7]">
      <LookbookSection />
    </main>
  );
}
