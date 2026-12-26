import type { Metadata } from "next";
import CollectionSection from "@/components/CollectionSection";

export const metadata: Metadata = {
  title: "Archive Collection — NAZARAT Couture",
  description:
    "Browse all ten signature South Asian festive suits crafted in raw mulberry silk, bandhani cotton, shisha mirrors, and Lucknowi chikankari.",
};

export default function CollectionPage() {
  return (
    <main className="w-full min-h-screen bg-[#ECEBE7]">
      <CollectionSection fullCatalog />
    </main>
  );
}
