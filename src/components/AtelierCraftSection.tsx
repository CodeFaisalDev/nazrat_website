"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  ArrowUpRight,
  Globe,
  Leaf,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { DRESSES } from "@/data/dresses";
import { useStore } from "@/context/StoreContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

const FABRIC_SPECS = [
  {
    id: "silk",
    title: "Raw Mulberry Silk",
    weightNum: "145",
    weight: "145 GSM",
    origin: "Kala Ghoda & Varanasi Looms",
    philosophy:
      "Structured enough to hold crisp architectural pleats yet supple along the neckline, paired with 100% breathable cotton mulmal lining.",
    plateIdx: 0,
  },
  {
    id: "voile",
    title: "Chikankari Cotton-Voile",
    weightNum: "88",
    weight: "88 GSM",
    origin: "Lucknowi Artisanal Clusters",
    philosophy:
      "Combed long-staple cotton embroidered over 45 hand-hours with white-on-white shadow stitches for featherlight all-day wear.",
    plateIdx: 2,
  },
  {
    id: "bandhani",
    title: "Natural Dye Bandhani",
    weightNum: "115",
    weight: "115 GSM",
    origin: "Kutch & Jaipur Vat Masters",
    philosophy:
      "Small-batch AZO-free mineral dye baths and hand-pinched knots anchored with soft woven gotta borders that never irritate skin.",
    plateIdx: 1,
  },
] as const;

const TRUST_PILLARS = [
  { icon: RefreshCw, title: "30-Day Exchanges", desc: "Effortless size or hue swaps" },
  { icon: Sparkles, title: "Small-Batch Craft", desc: "Under 50 numbered runs" },
  { icon: Globe, title: "Global Dispatch", desc: "Insured courier in 5–7 days" },
  { icon: Leaf, title: "Mulmal Lined", desc: "Zero scratchy polyester" },
] as const;

const CRAFT_GALLERY = [
  {
    id: "zari",
    dress: DRESSES[0],
    image: DRESSES[0].images.detailTop,
    title: "145 GSM Antique Zari Silk",
    subtitle: "Hand-Guided Metallic Marodi",
    note: "Hand-guided metallic marodi work over structured slub mulberry silk with pure cotton-voile comfort inner lining.",
  },
  {
    id: "bandhani",
    dress: DRESSES[3],
    image: DRESSES[3].images.detailHem,
    title: "Kutchi Bandhani & Gota",
    subtitle: "Hand-Tied Vat Resist Dye",
    note: "Resist-dyed tie knots finished cleanly with hand-sewn metallic cuffs along crisp cotton-silk.",
  },
  {
    id: "shisha",
    dress: DRESSES[1],
    image: DRESSES[1].images.detailTop,
    title: "Shisha Mirror & Dori Work",
    subtitle: "Real Glass Bevelled Craft",
    note: "Bevelled real glass mirrors anchored with champagne silk dori borders on featherlight georgette.",
  },
  {
    id: "phulkari",
    dress: DRESSES[8],
    image: DRESSES[8].images.detailTop,
    title: "Bagh Phulkari Geometry",
    subtitle: "Reverse-Warp Silk Floss",
    note: "Dense jewel-toned silk floss embroidery sewn stitch by stitch from the reverse warp.",
  },
];

export default function AtelierCraftSection({
  compactTop = false,
}: {
  compactTop?: boolean;
}) {
  const {
    setIsBagOpen,
    craftSpecId: activeSpecId,
    setCraftSpecId: setActiveSpecId,
    craftPlateIdx: activePlateIdx,
    setCraftPlateIdx: setActivePlateIdx,
  } = useStore();

  const containerRef = useRef<HTMLElement>(null);
  const specPanelRef = useRef<HTMLDivElement>(null);
  const plateStageRef = useRef<HTMLDivElement>(null);

  const activeSpec =
    FABRIC_SPECS.find((s) => s.id === activeSpecId) ?? FABRIC_SPECS[0];
  const activePlate = CRAFT_GALLERY[activePlateIdx] ?? CRAFT_GALLERY[0];

  useGSAP(
    () => {
      if (!specPanelRef.current) return;
      gsap.fromTo(
        specPanelRef.current,
        { y: 8, opacity: 0.4 },
        { y: 0, opacity: 1, duration: 0.36, ease: "power3.out" }
      );
    },
    { scope: containerRef, dependencies: [activeSpecId] }
  );

  useGSAP(
    () => {
      if (!plateStageRef.current) return;
      gsap.fromTo(
        plateStageRef.current,
        { opacity: 0.45, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.42, ease: "power3.out" }
      );
    },
    { scope: containerRef, dependencies: [activePlateIdx] }
  );

  const handleSelectSpec = (spec: (typeof FABRIC_SPECS)[number]) => {
    setActiveSpecId(spec.id);
    setActivePlateIdx(spec.plateIdx);
  };

  return (
    <section
      ref={containerRef}
      id="craft"
      className={`relative w-full bg-[#FAF9F6] border-t border-black/8 px-4 sm:px-5 md:px-12 ${
        compactTop
          ? "lg:h-dvh lg:overflow-hidden py-12 md:py-14 lg:py-0 lg:pt-[90px] lg:pb-5 flex flex-col justify-between"
          : "lg:h-dvh lg:overflow-hidden py-12 md:py-14 lg:py-0 lg:pt-[90px] lg:pb-4 flex flex-col justify-between"
      }`}
    >
      <div className="max-w-[1440px] w-full mx-auto flex-1 min-h-0 flex flex-col justify-between gap-3">
        {/* Top Architectural Header + Unified Loom Spec Bar */}
        <div className="shrink-0 flex flex-col lg:flex-row lg:items-end justify-between gap-2.5 pb-2.5 border-b border-black/10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#0B5C3C] mb-1">
              Brand Story & Proof
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl xl:text-4xl font-medium leading-[1.04] text-[#1A1817]">
              Woven in small batches. Tailored for real movement.
            </h2>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap">
            {FABRIC_SPECS.map((spec) => {
              const active = spec.id === activeSpecId;
              return (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => handleSelectSpec(spec)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.12em] transition-all cursor-pointer ${
                    active
                      ? "bg-[#1A1817] text-white shadow-xs"
                      : "bg-[#ECEBE7]/85 text-[#49433E] hover:bg-[#ECEBE7] border border-black/8"
                  }`}
                >
                  {spec.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Balanced 12-Col Bento Dossier */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Column: Obsidian Textile Monolith (GSM + Integrated 2x2 Trust Pillars) + Emerald Carry Bag Strip */}
          <div className="lg:col-span-5 lg:h-full min-h-0 flex flex-col justify-between gap-3">
            {/* Dark Charcoal Atelier Provenance Card */}
            <div className="flex-1 min-h-0 relative rounded-3xl bg-[#191716] text-[#ECEBE7] p-5 xl:p-6 flex flex-col justify-between gap-4 overflow-hidden shadow-[0_18px_46px_rgba(0,0,0,0.12)]">
              {/* Oversized Background GSM Watermark */}
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute -right-2 -top-6 font-display-hero text-[8.5rem] xl:text-[10.5rem] leading-none text-white/[0.04]"
              >
                {activeSpec.weightNum}
              </span>

              <div ref={specPanelRef} className="relative z-10 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/12 text-[9px] font-bold uppercase tracking-[0.16em] text-[#D9B15F]">
                    Loom Specification
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D9B15F]">
                    {activeSpec.origin}
                  </span>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="font-editorial text-4xl xl:text-5xl font-semibold text-white">
                    {activeSpec.weight}
                  </span>
                  <span className="text-xs uppercase tracking-[0.18em] text-white/60">
                    {activeSpec.title}
                  </span>
                </div>

                <p className="text-xs xl:text-sm text-white/78 leading-relaxed">
                  {activeSpec.philosophy}
                </p>
              </div>

              {/* Integrated 2x2 Scannable Trust Grid Inside Dark Monolith */}
              <div className="relative z-10 grid grid-cols-2 gap-2 pt-3 border-t border-white/10">
                {TRUST_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="p-2.5 rounded-2xl bg-white/[0.05] border border-white/10 flex items-start gap-2.5"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#D9B15F] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-white leading-tight truncate">
                          {pillar.title}
                        </p>
                        <p className="text-[10px] text-white/60 mt-0.5 leading-tight">
                          {pillar.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cohesive Emerald Packaging Privilege Bar */}
            <div className="shrink-0 p-3.5 rounded-2xl bg-[#0B5C3C] text-white flex items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/assets/bag.webp"
                  alt="Nazarat Couture Gift Bag"
                  className="w-11 h-12 object-contain shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.28)]"
                />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#E5C67D]">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Heirloom Packaging</span>
                  </span>
                  <p className="font-editorial text-lg font-medium leading-tight truncate">
                    50% Off First Order · Code FIRST50
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsBagOpen(true)}
                className="shrink-0 px-4 py-2 rounded-full bg-[#FAF9F6] hover:bg-[#E5C67D] text-[#1A1817] text-[10px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                Open Bag →
              </button>
            </div>
          </div>

          {/* Right Column: Full-Bleed Craft Observatory Stage + 4 Macro Selector Switchers */}
          <div className="lg:col-span-7 lg:h-full min-h-0 flex flex-col justify-between gap-3">
            <div
              ref={plateStageRef}
              className="flex-1 min-h-[260px] lg:min-h-0 relative rounded-3xl overflow-hidden border border-black/10 grid grid-cols-1 md:grid-cols-12 items-stretch shadow-[0_14px_40px_rgba(0,0,0,0.05)]"
              style={{ backgroundColor: activePlate.dress.heroBg }}
            >
              {/* Left Text Info Column inside Feature Plate */}
              <div className="md:col-span-5 p-5 xl:p-7 flex flex-col justify-between gap-3 relative z-10">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-[0.16em] text-white"
                      style={{ backgroundColor: activePlate.dress.accentColor }}
                    >
                      0{activePlateIdx + 1} / 04 · {activePlate.dress.shortLine1}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6C6560]">
                      {activePlate.subtitle}
                    </p>
                    <h3 className="font-editorial text-2xl xl:text-4xl font-semibold text-[#1A1817] mt-1 leading-[1.06]">
                      {activePlate.title}
                    </h3>
                  </div>
                  <p className="text-xs xl:text-sm text-[#4F4945] leading-relaxed">
                    {activePlate.note}
                  </p>
                </div>

                <div className="pt-3 border-t border-black/10 flex items-center justify-between gap-2">
                  <Link
                    href={`/dresses/${activePlate.dress.slug}`}
                    className="group inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A1817] hover:bg-[#0B5C3C] text-white text-[10px] font-bold uppercase tracking-[0.14em] transition-colors"
                  >
                    <span>Inspect Silhouette</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                  <ArrowRight className="w-4 h-4 text-[#1A1817]/35 hidden sm:block" />
                </div>
              </div>

              {/* Full-Height Edge-to-Edge Macro Photograph */}
              <div className="md:col-span-7 relative min-h-[240px] lg:min-h-0 overflow-hidden bg-white/25">
                <img
                  src={activePlate.image}
                  alt={activePlate.title}
                  className="lg:absolute lg:inset-0 w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                />
                <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#191716]/80 backdrop-blur-md text-white text-[9px] font-semibold uppercase tracking-[0.16em]">
                  Macro Weave View
                </span>
              </div>
            </div>

            {/* 4 Architectural Plate Selector Cards */}
            <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CRAFT_GALLERY.map((plate, idx) => {
                const active = idx === activePlateIdx;
                return (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => setActivePlateIdx(idx)}
                    className={`p-2 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      active
                        ? "bg-[#1A1817] text-white border-[#1A1817] shadow-sm"
                        : "bg-white text-[#1A1817] border-black/10 hover:border-black/30"
                    }`}
                  >
                    <img
                      src={plate.image}
                      alt={plate.title}
                      className="w-9 h-10 rounded-xl object-cover shrink-0 border border-black/10"
                    />
                    <div className="min-w-0">
                      <span
                        className={`text-[9px] font-bold uppercase tracking-[0.14em] ${
                          active ? "text-[#E5C67D]" : "text-[#6C6560]"
                        }`}
                      >
                        0{idx + 1} · Macro
                      </span>
                      <p className="text-[11px] font-semibold leading-tight truncate mt-0.5">
                        {plate.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
