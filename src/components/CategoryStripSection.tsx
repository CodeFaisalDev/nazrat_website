"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Compass } from "lucide-react";
import { DRESSES, type DressProduct } from "@/data/dresses";
import { useStore } from "@/context/StoreContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

const CATEGORY_PORTALS: Array<{
  num: string;
  category: DressProduct["category"];
  label: string;
  subtitle: string;
  word1: string;
  word2: string;
  leadDress: DressProduct;
}> = [
  {
    num: "01",
    category: "Festive Silk",
    label: "Festive Silk",
    subtitle: "Mulberry raw silk & antique zari drape",
    word1: "FESTIVE",
    word2: "SILK",
    leadDress: DRESSES[0],
  },
  {
    num: "02",
    category: "Bandhani Craft",
    label: "Bandhani Craft",
    subtitle: "Hand-knotted Kutchi tie-dye artistry",
    word1: "KUTCHI",
    word2: "BANDHANI",
    leadDress: DRESSES[3],
  },
  {
    num: "03",
    category: "Chikankari & Ivory",
    label: "Chikankari & Ivory",
    subtitle: "Featherlight cotton-voile shadow work",
    word1: "IVORY",
    word2: "CHIKAN",
    leadDress: DRESSES[2],
  },
  {
    num: "04",
    category: "Mirror & Zari",
    label: "Mirror & Zari",
    subtitle: "Hand-stitched shisha & metallic dori",
    word1: "SHISHA",
    word2: "MIRROR",
    leadDress: DRESSES[1],
  },
];

export default function CategoryStripSection() {
  const { selectCategoryAndScroll } = useStore();
  const [hoveredPortal, setHoveredPortal] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      const cards = sectionRef.current.querySelectorAll(".category-monolith");
      gsap.fromTo(
        cards,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 84%",
            once: true,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Shop by artisanal craft category"
      className="relative w-full lg:h-dvh lg:overflow-hidden bg-[#FAF9F6] border-t border-black/8 py-12 md:py-14 lg:pt-[90px] lg:pb-6 px-4 sm:px-5 md:px-12 flex flex-col justify-between"
    >
      <div className="max-w-[1440px] w-full mx-auto flex-1 min-h-0 flex flex-col justify-between gap-4">
        <div className="shrink-0 flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.26em] text-[#0B5C3C] mb-1">
              <Compass className="w-3.5 h-3.5" />
              <span>Curated Craft Edit</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl md:text-5xl font-medium text-[#1A1817] leading-[1.04]">
              Explore by heirloom silhouette.
            </h2>
          </div>
          <p className="hidden sm:block text-xs text-[#6C6560] max-w-xs leading-relaxed">
            Select a traditional discipline to jump straight to tailored ensembles in our archive.
          </p>
        </div>

        {/* Mobile 2x2 App Category Grid -> Desktop 4 Expanding Monoliths */}
        <div className="flex-1 min-h-0 grid grid-cols-2 lg:flex gap-3 md:gap-4">
          {CATEGORY_PORTALS.map((portal) => {
            const count = DRESSES.filter((d) => d.category === portal.category).length;
            const isHovered = hoveredPortal === portal.category;

            return (
              <button
                key={portal.category}
                type="button"
                onMouseEnter={() => setHoveredPortal(portal.category)}
                onMouseLeave={() => setHoveredPortal(null)}
                onClick={() => selectCategoryAndScroll(portal.category)}
                className={`
                  category-monolith group relative rounded-2xl md:rounded-3xl overflow-hidden border border-black/10
                  text-left cursor-pointer transition-all duration-700 ease-out
                  h-[235px] sm:h-[300px] lg:h-full flex flex-col justify-between p-3 sm:p-4 md:p-5
                  ${
                    isHovered
                      ? "lg:flex-[1.45] shadow-[0_24px_56px_rgba(0,0,0,0.1)]"
                      : "lg:flex-1 shadow-[0_8px_24px_rgba(0,0,0,0.03)]"
                  }
                `}
                style={{ backgroundColor: portal.leadDress.heroBg }}
              >
                <span
                  className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display-hero uppercase text-3xl sm:text-5xl md:text-6xl leading-[0.86] opacity-15 group-hover:opacity-26 transition-all duration-500 group-hover:scale-105"
                  style={{ color: portal.leadDress.accentColor }}
                >
                  {portal.word1}
                  <br />
                  {portal.word2}
                </span>

                <div className="relative z-20 flex items-center justify-between">
                  <span
                    className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.12em] text-white"
                    style={{ backgroundColor: portal.leadDress.accentColor }}
                  >
                    {portal.num} · {count} Suits
                  </span>
                  <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/85 text-[#1A1817] flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                    <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </span>
                </div>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 top-8 sm:top-10 z-10 overflow-hidden">
                  <img
                    src={portal.leadDress.images.angle}
                    alt={portal.label}
                    className="lg:absolute lg:inset-0 w-full h-full object-contain object-bottom transition-transform duration-700 ease-out group-hover:scale-[1.06] group-hover:-translate-y-1"
                  />
                </div>

                <div className="relative z-20 mt-auto p-2.5 sm:p-3.5 rounded-xl md:rounded-2xl bg-[#FAF9F6]/92 backdrop-blur-md border border-black/8 transition-transform duration-300 group-hover:-translate-y-0.5">
                  <h3 className="font-editorial text-base sm:text-xl md:text-2xl font-semibold text-[#1A1817] leading-tight">
                    {portal.label}
                  </h3>
                  <p className="hidden sm:block text-[11px] text-[#554F4B] mt-0.5 line-clamp-1">
                    {portal.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
