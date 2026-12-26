"use client";

import React, { useMemo, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowUpRight,
  CheckCircle2,
  Ruler,
  Sparkles,
  Star,
} from "lucide-react";
import { DRESSES } from "@/data/dresses";
import { useStore } from "@/context/StoreContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

const COMMUNITY_FITS = [
  {
    id: 1,
    client: "Tara Deshmukh",
    firstName: "Tara",
    city: "Mumbai",
    height: `5'3"`,
    sizeWorn: "XS",
    fitGroup: "XS–S",
    fitVerdict: "True to Size · Hem 43.5\"",
    shouldersFit: "True Fit",
    drapeScore: 98,
    comment:
      "Chikankari cotton breathes effortlessly through humid afternoon pujas with zero transparency.",
    dress: DRESSES[2], // Safa White Lucknowi
    image: DRESSES[2].images.front,
  },
  {
    id: 2,
    client: "Zara & Mehr Malhotra",
    firstName: "Zara & Mehr",
    city: "South Delhi",
    height: `5'6"`,
    sizeWorn: "M",
    fitGroup: "M",
    fitVerdict: "Fluid Drape · Gharara Tie-Waist",
    shouldersFit: "Structured",
    drapeScore: 99,
    comment:
      "Mirrors catch evening lighting cleanly without snagging the dupatta net border.",
    dress: DRESSES[1], // Noor Ivory Gharara
    image: DRESSES[1].images.angle,
  },
  {
    id: 3,
    client: "Sanaa Siddiqui",
    firstName: "Sanaa",
    city: "London",
    height: `5'7"`,
    sizeWorn: "M",
    fitGroup: "M",
    fitVerdict: "Tailored Shoulder · 145 GSM",
    shouldersFit: "Exact Line",
    drapeScore: 97,
    comment:
      "Structured wine silk holds its architectural line right out of the signature emerald bag.",
    dress: DRESSES[0], // Rooh Maroon Zari
    image: DRESSES[0].images.angle,
  },
  {
    id: 4,
    client: "Devika Nair",
    firstName: "Devika",
    city: "Bengaluru",
    height: `5'8"`,
    sizeWorn: "L",
    fitGroup: "L–XL",
    fitVerdict: "Relaxed Patiala Cut · Long Sleeves",
    shouldersFit: "Easy Drape",
    drapeScore: 98,
    comment:
      "Bandhani emerald knots pop vividly and the pleated salwar allows comfortable movement.",
    dress: DRESSES[3], // Zoya Emerald
    image: DRESSES[3].images.front,
  },
  {
    id: 5,
    client: "Aisha Qureshi",
    firstName: "Aisha",
    city: "Jaipur",
    height: `5'5"`,
    sizeWorn: "XL",
    fitGroup: "L–XL",
    fitVerdict: "Generous Flare · Lined Kurta",
    shouldersFit: "Relaxed",
    drapeScore: 99,
    comment:
      "Cotton mulmal inner lining stays cool and gentle on skin during multi-hour sangeet events.",
    dress: DRESSES[6], // Shab Black Phulkari
    image: DRESSES[6].images.angle,
  },
] as const;

const PRESS_QUOTES = [
  {
    publication: "VOGUE INDIA",
    quote:
      "\"Nazarat distill heritage embroidery into contemporary silhouettes that move like liquid silk.\"",
  },
  {
    publication: "HARPER'S BAZAAR",
    quote:
      "\"One of the rare digital couture houses balancing true handloom craft with effortless checkout.\"",
  },
  {
    publication: "ELLE BRIDAL",
    quote:
      "\"From mirror-set ghararas to breathable chikankari, Nazarat solves modern trousseau comfort.\"",
  },
  {
    publication: "VERVE CRAFT",
    quote:
      "\"Small-batch weaving discipline anchored by natural mulmal linings and zero plastic packaging.\"",
  },
] as const;

export default function SocialProofSection() {
  const {
    requestInspectDress,
    formatPrice,
    communityFilter: fitFilter,
    setCommunityFilter: setFitFilter,
    communityClientId: selectedClientId,
    setCommunityClientId: setSelectedClientId,
    communityPressIdx: activePressIdx,
    setCommunityPressIdx: setActivePressIdx,
  } = useStore();

  const sectionRef = useRef<HTMLElement>(null);
  const museStageRef = useRef<HTMLDivElement>(null);
  const dossierRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLParagraphElement>(null);

  const visibleFits = useMemo(() => {
    if (fitFilter === "All") return COMMUNITY_FITS;
    return COMMUNITY_FITS.filter((f) => f.fitGroup === fitFilter);
  }, [fitFilter]);

  const featuredMuse =
    visibleFits.find((f) => f.id === selectedClientId) ?? visibleFits[0] ?? COMMUNITY_FITS[0];

  useGSAP(
    () => {
      if (museStageRef.current) {
        gsap.fromTo(
          museStageRef.current,
          { opacity: 0.45, scale: 0.98 },
          { opacity: 1, scale: 1, duration: 0.42, ease: "power3.out" }
        );
      }
      if (dossierRef.current) {
        gsap.fromTo(
          dossierRef.current,
          { y: 8, opacity: 0.45 },
          { y: 0, opacity: 1, duration: 0.36, ease: "power3.out" }
        );
      }
    },
    { scope: sectionRef, dependencies: [featuredMuse.id, fitFilter] }
  );

  useGSAP(
    () => {
      if (!quoteRef.current) return;
      gsap.fromTo(
        quoteRef.current,
        { y: 8, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.36, ease: "power3.out" }
      );
    },
    { scope: sectionRef, dependencies: [activePressIdx] }
  );

  return (
    <section
      ref={sectionRef}
      id="community"
      className="relative w-full lg:h-dvh lg:overflow-hidden bg-[#ECEBE7] border-t border-black/8 py-12 md:py-14 lg:py-0 lg:pt-[90px] lg:pb-4 px-4 sm:px-5 md:px-12 flex flex-col justify-between"
    >
      <div className="max-w-[1440px] w-full mx-auto flex-1 min-h-0 flex flex-col justify-between gap-3">
        {/* Header Bar + Single-Row Segmented Size Filter */}
        <div className="shrink-0 flex flex-col lg:flex-row lg:items-center justify-between gap-2 pb-2.5 border-b border-black/10">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#751524] mb-0.5">
              <Sparkles className="w-3 h-3" />
              <span>Worn By Our Community · Verified Fit Journal</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl xl:text-4xl font-medium text-[#1A1817] leading-[1.04]">
              Real silhouettes, heights, and verified drape notes.
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] inline-flex items-center gap-1 shrink-0">
              <Ruler className="w-3.5 h-3.5 text-[#0B5C3C]" />
              <span>Filter Size Fit:</span>
            </span>
            <div className="grid grid-cols-4 gap-1.5 w-full sm:w-auto sm:flex">
              {(["All", "XS–S", "M", "L–XL"] as const).map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setFitFilter(grp)}
                  className={`px-2 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all cursor-pointer text-center ${
                    fitFilter === grp
                      ? "bg-[#1A1817] text-white shadow-xs"
                      : "bg-white/85 text-[#49433E] hover:bg-white border border-black/8"
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Redesigned Editorial Muse Portrait (5 cols) + Verified Fit Journal & Equal Strip (7 cols) */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* LEFT: Full-Height Monumental Muse Portrait Stage (Zero Empty Sky!) */}
          <div
            ref={museStageRef}
            onClick={() => requestInspectDress(featuredMuse.dress.id)}
            className="lg:col-span-5 relative h-[360px] sm:h-[420px] lg:h-full min-h-0 rounded-3xl border border-black/10 overflow-hidden cursor-pointer group transition-colors duration-500 shadow-[0_14px_40px_rgba(0,0,0,0.05)]"
            style={{ backgroundColor: featuredMuse.dress.heroBg }}
          >
            {/* Full-Span Editorial Watermark Typography Behind Model */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center opacity-16"
              style={{ color: featuredMuse.dress.accentColor }}
            >
              <span className="font-display-hero uppercase text-[14vw] lg:text-[5.8vw] leading-[0.84]">
                {featuredMuse.city}
              </span>
              <span className="font-display-hero uppercase text-[10vw] lg:text-[4vw] leading-[0.9] mt-1">
                SIZE {featuredMuse.sizeWorn} · {featuredMuse.height}
              </span>
            </div>

            {/* Top Floating Meta Row */}
            <div className="relative z-20 p-4 flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-white/94 backdrop-blur-sm text-[10px] font-bold uppercase tracking-[0.12em] text-[#1A1817] shadow-xs">
                {featuredMuse.client} · {featuredMuse.height}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0B5C3C] text-white text-[10px] font-bold uppercase tracking-[0.12em] shadow-xs">
                <CheckCircle2 className="w-3 h-3" />
                <span>Drape {featuredMuse.drapeScore}%</span>
              </span>
            </div>

            {/* Tall Edge-to-Edge Cutout Portrait */}
            <img
              src={featuredMuse.image}
              alt={`${featuredMuse.client} wearing ${featuredMuse.dress.fullName}`}
              className="absolute inset-x-0 bottom-0 top-10 z-10 w-full h-[calc(100%-40px)] object-contain object-bottom drop-shadow-[0_24px_38px_rgba(0,0,0,0.18)] transition-transform duration-700 group-hover:scale-[1.03]"
            />

            {/* Bottom Floating View Trigger */}
            <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-[#191716]/85 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-[0.16em] whitespace-nowrap opacity-90 group-hover:opacity-100 transition-all">
              View {featuredMuse.dress.fullName} →
            </div>
          </div>

          {/* RIGHT: Verified Fit Journal + Symmetric Full-Row Muse Switcher + Dark Press Dock */}
          <div className="lg:col-span-7 lg:h-full min-h-0 flex flex-col justify-between gap-3">
            {/* 1. Editorial Collector Dossier Card */}
            <div
              ref={dossierRef}
              className="flex-1 min-h-0 rounded-3xl bg-[#FAF9F6] border border-black/10 p-4 sm:p-5 xl:p-6 flex flex-col justify-between gap-3 shadow-[0_12px_36px_rgba(0,0,0,0.04)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5 text-[#C7932B]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#0B5C3C]">
                    Verified Collector · {featuredMuse.fitVerdict}
                  </span>
                </div>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-[0.14em] text-white"
                  style={{ backgroundColor: featuredMuse.dress.accentColor }}
                >
                  Wearing Size {featuredMuse.sizeWorn}
                </span>
              </div>

              <p className="font-editorial text-xl sm:text-2xl xl:text-[28px] leading-[1.24] text-[#1A1817]">
                &ldquo;{featuredMuse.comment}&rdquo;
              </p>

              {/* Fit Verification Strip + Direct Shop CTA */}
              <div className="pt-3 border-t border-black/8 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-4 text-[11px]">
                  <div>
                    <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-[#6C6560]">
                      Collector
                    </span>
                    <strong className="text-[#1A1817]">
                      {featuredMuse.client} · {featuredMuse.city}
                    </strong>
                  </div>
                  <div className="hidden sm:block h-6 w-px bg-black/10" />
                  <div className="hidden sm:block">
                    <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-[#6C6560]">
                      Shoulders & Fit
                    </span>
                    <strong className="text-[#0B5C3C]">{featuredMuse.shouldersFit}</strong>
                  </div>
                </div>

                <Link
                  href={`/dresses/${featuredMuse.dress.slug}`}
                  aria-label={`Shop ${featuredMuse.dress.fullName}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A1817] hover:bg-[#0B5C3C] text-white text-[10px] font-bold uppercase tracking-[0.16em] transition-colors shrink-0"
                >
                  <span>
                    Shop {featuredMuse.dress.shortLine1} · {formatPrice(featuredMuse.dress.price)}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* 2. Symmetric Muse Strip (5-Column on All, 2-Column on Filter — ZERO Blank Hole!) */}
            <div
              className={`shrink-0 gap-2 ${
                visibleFits.length <= 2
                  ? "grid grid-cols-2"
                  : "flex overflow-x-auto no-scrollbar snap-x sm:grid sm:grid-cols-5 sm:overflow-visible"
              }`}
            >
              {visibleFits.map((item) => {
                const isSelected = item.id === featuredMuse.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedClientId(item.id)}
                    onMouseEnter={() => setSelectedClientId(item.id)}
                    className={`group relative rounded-2xl overflow-hidden border text-left flex flex-col justify-between h-[160px] lg:h-[168px] xl:h-[188px] cursor-pointer transition-all duration-300 ${
                      visibleFits.length > 2 ? "w-[138px] shrink-0 snap-start sm:w-auto" : ""
                    } ${
                      isSelected
                        ? "ring-2 ring-offset-1 ring-[#1A1817] border-transparent shadow-md"
                        : "bg-[#FAF9F6] border-black/10 hover:border-black/30 opacity-85 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: item.dress.heroBg }}
                  >
                    <div className="shrink-0 relative z-20 p-1.5 flex items-center justify-between gap-1">
                      <span className="px-1.5 py-0.5 rounded-full bg-white/92 text-[8px] sm:text-[9px] font-bold tracking-[0.06em] text-[#1A1817]">
                        {item.height} · {item.sizeWorn}
                      </span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-[#0B5C3C] shadow-xs" />
                      )}
                    </div>

                    <div className="relative z-10 flex-1 min-h-0 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.client}
                        className="absolute inset-0 w-full h-full object-contain object-bottom transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="shrink-0 relative z-20 px-2 py-1.5 bg-[#FAF9F6]/94 backdrop-blur-sm border-t border-black/8">
                      <p className="text-[11px] font-bold text-[#1A1817] truncate">
                        {item.firstName}
                      </p>
                      <p className="text-[9px] text-[#6C6560] truncate">{item.city}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 3. Interactive Dark Atelier Press Validation Bar */}
            <div className="shrink-0 p-3.5 xl:p-4 rounded-2xl bg-[#191716] text-white space-y-1.5 shadow-md">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2 overflow-x-auto no-scrollbar whitespace-nowrap">
                {PRESS_QUOTES.map((press, idx) => (
                  <button
                    key={press.publication}
                    type="button"
                    onClick={() => setActivePressIdx(idx)}
                    className={`shrink-0 font-display-hero text-sm md:text-base tracking-[0.12em] uppercase transition-all cursor-pointer pb-0.5 border-b-2 ${
                      idx === activePressIdx
                        ? "text-[#E5C67D] border-[#E5C67D]"
                        : "text-white/35 border-transparent hover:text-white/75"
                    }`}
                  >
                    {press.publication}
                  </button>
                ))}
              </div>

              <p
                ref={quoteRef}
                className="font-editorial italic text-base md:text-lg text-[#ECEBE7] leading-snug"
              >
                {PRESS_QUOTES[activePressIdx].quote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
