"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { DRESSES, SIZES } from "@/data/dresses";
import { useStore, type DressSize } from "@/context/StoreContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

const CHAPTERS = [
  {
    id: "mehendi",
    number: "01",
    season: "Courtyard Afternoon",
    title: "Shop the Mehendi Look",
    description:
      "Inspect intricate handwork hotspots across the lead emerald ensemble, then reserve coordinated celebratory pieces in one click.",
    leadDress: DRESSES[3], // Zoya Emerald Bandhani
    companionDress: DRESSES[4], // Kesar Silk Patiala
    otherIds: [3, 7, 8],
    bg: "#EAECE8",
    hotspots: [
      {
        id: "yoke",
        top: "27%",
        left: "49%",
        technique: "Antique Zari & Resham",
        title: "Antique Gold Yoke & Sequins",
        detail: "Hand-couched floral resham motifs framed on pure 115 GSM emerald cotton-silk.",
        thumb: DRESSES[3].images.detailTop,
      },
      {
        id: "dupatta",
        top: "47%",
        left: "60%",
        technique: "Bhuj Hand-Tie Resist",
        title: "Hand-Tied Kutchi Bandhani",
        detail: "Micro-knotted diamond wave resist-dyed by Kutchi artisans with woven gotta trim.",
        thumb: DRESSES[3].images.angle,
      },
      {
        id: "hem",
        top: "68%",
        left: "47%",
        technique: "Gota Patti Salwar Finish",
        title: "Gota Patti Salwar Trim",
        detail: "Woven metallic gold lace anchoring a fluid festive patiala pleat without snagging.",
        thumb: DRESSES[3].images.detailHem,
      },
    ],
  },
  {
    id: "sangeet",
    number: "02",
    season: "Candlelight Reception",
    title: "Shop the Sangeet Look",
    description:
      "Raw mulberry burgundy paired with burnished champagne tissue gold for candlelit reception evenings.",
    leadDress: DRESSES[0], // Rooh Maroon Zari
    companionDress: DRESSES[7], // Champa Gold Tissue
    otherIds: [5, 6, 4],
    bg: "#EEE6E7",
    hotspots: [
      {
        id: "yoke",
        top: "26%",
        left: "48%",
        technique: "Twisted Marodi Embroidery",
        title: "Marodi Zari Neckline",
        detail: "Antique twisted metallic thread work set cleanly onto 145 GSM wine raw silk.",
        thumb: DRESSES[0].images.detailTop,
      },
      {
        id: "dupatta",
        top: "48%",
        left: "61%",
        technique: "Organza Scallop Border",
        title: "Scalloped Organza Veil",
        detail: "Featherlight silk organza bordered with hand-stitched double-gold zari scallops.",
        thumb: DRESSES[0].images.angle,
      },
      {
        id: "hem",
        top: "70%",
        left: "49%",
        technique: "Tailored Ankle Zari",
        title: "Embroidered Cigarette Pants",
        detail: "Narrow architectural silk trousers finished evenly around the ankle cuff.",
        thumb: DRESSES[0].images.detailHem,
      },
    ],
  },
  {
    id: "nikah",
    number: "03",
    season: "Heirloom Serenity",
    title: "Shop the Nikah Dawn Look",
    description:
      "Hand-set shisha mirrors paired with breathable featherlight alabaster Lucknowi chikankari.",
    leadDress: DRESSES[1], // Noor Ivory Gharara
    companionDress: DRESSES[2], // Safa White Lucknowi
    otherIds: [2, 10, 9],
    bg: "#E9E7E1",
    hotspots: [
      {
        id: "yoke",
        top: "27%",
        left: "49%",
        technique: "Bevelled Mirror & Dori",
        title: "Bevelled Shisha Neckline",
        detail: "Real hand-framed glass mirrors anchored cleanly with pearl champagne silk dori.",
        thumb: DRESSES[1].images.detailTop,
      },
      {
        id: "dupatta",
        top: "49%",
        left: "62%",
        technique: "Hand-Beaded Scallop Net",
        title: "Gossamer Scallop Net",
        detail: "Weightless net veil edged in beaded floral scalloped embroidery along every edge.",
        thumb: DRESSES[1].images.angle,
      },
      {
        id: "hem",
        top: "69%",
        left: "48%",
        technique: "Tiered Festive Flare",
        title: "Two-Tier Mirror Gharara",
        detail: "Architectural flare skirt engineered to catch subtle evening light in motion.",
        thumb: DRESSES[1].images.detailHem,
      },
    ],
  },
] as const;

export default function LookbookSection({ compact = false }: { compact?: boolean }) {
  const {
    addToCart,
    triggerBagFlight,
    requestInspectDress,
    formatPrice,
    lookbookChapter: activeChapterId,
    setLookbookChapter: setActiveChapterId,
    lookbookHotspot: activeHotspotIdx,
    setLookbookHotspot: setActiveHotspotIdx,
  } = useStore();
  const [leadSize, setLeadSize] = useState<DressSize>("M");
  const [includeCompanion, setIncludeCompanion] = useState(true);
  const [addedLook, setAddedLook] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hotspotCardRef = useRef<HTMLDivElement>(null);

  const chapter = CHAPTERS.find((c) => c.id === activeChapterId) ?? CHAPTERS[0];
  const activeHotspot = chapter.hotspots[activeHotspotIdx] ?? chapter.hotspots[0];
  const chapterDresses = chapter.otherIds
    .map((id) => DRESSES.find((d) => d.id === id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  useGSAP(
    () => {
      if (!stageRef.current) return;
      gsap.fromTo(
        stageRef.current,
        { opacity: 0.45, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.52, ease: "power3.out" }
      );
    },
    { scope: sectionRef, dependencies: [activeChapterId] }
  );

  useGSAP(
    () => {
      if (!hotspotCardRef.current) return;
      gsap.fromTo(
        hotspotCardRef.current,
        { y: 12, scale: 0.97, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.38, ease: "back.out(1.4)" }
      );
    },
    { scope: sectionRef, dependencies: [activeHotspotIdx, activeChapterId] }
  );

  const bundleTotal =
    chapter.leadDress.price + (includeCompanion ? chapter.companionDress.price : 0);

  const handleBuyLook = () => {
    addToCart(chapter.leadDress.id, leadSize, 1);
    if (includeCompanion) {
      addToCart(chapter.companionDress.id, leadSize, 1);
    }
    triggerBagFlight(chapter.leadDress, stageRef.current, "collection");
    setAddedLook(true);
    window.setTimeout(() => setAddedLook(false), 1800);
  };

  return (
    <section
      ref={sectionRef}
      id="lookbook"
      className={`relative w-full border-t border-black/8 transition-colors duration-700 px-4 sm:px-5 md:px-12 ${
        compact
          ? "lg:h-dvh lg:overflow-hidden py-12 md:py-14 lg:py-0 lg:pt-[90px] lg:pb-4 flex flex-col justify-between"
          : "scroll-mt-24 pt-24 sm:pt-28 pb-14 md:pb-16 min-h-screen flex flex-col justify-between"
      }`}
      style={{ backgroundColor: chapter.bg }}
    >
      <div className="max-w-[1440px] w-full mx-auto flex-1 min-h-0 flex flex-col justify-between gap-2.5">
        {/* Chapter Header + Selector Tabs */}
        <div className="shrink-0 flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          <div>
            <div
              className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.26em]"
              style={{ color: chapter.leadDress.accentColor }}
            >
              <Compass className="w-3 h-3" />
              <span>Editorial Lookbook · Chapter {chapter.number}</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl xl:text-4xl font-medium leading-[1.04] text-[#1A1817]">
              {chapter.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-1.5">
              {CHAPTERS.map((ch) => {
                const active = ch.id === activeChapterId;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setActiveChapterId(ch.id);
                      setActiveHotspotIdx(0);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] transition-all cursor-pointer ${
                      active
                        ? "text-white shadow-sm"
                        : "bg-white/75 text-[#49433E] hover:bg-white border border-black/8"
                    }`}
                    style={active ? { backgroundColor: ch.leadDress.accentColor } : undefined}
                  >
                    {ch.number} · {ch.id}
                  </button>
                );
              })}
            </div>
            {compact && (
              <Link
                href="/lookbook"
                className="group inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1A1817] underline underline-offset-4"
              >
                <span>Full Lookbook</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Unified 100dvh Lookbook Stage + Reimagined Architectural Look 1/2/3 Deck */}
        <div
          ref={stageRef}
          className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-4 rounded-3xl bg-[#FAF9F6] border border-black/8 p-3.5 md:p-4 shadow-[0_18px_54px_rgba(0,0,0,0.05)]"
        >
          {/* Left Interactive Hotspot Photograph (absolute inset-0 keeps image strictly inside available stage height!) */}
          <div className="lg:col-span-6 relative lg:h-full min-h-0 flex flex-col gap-2.5">
            <div
              className="relative h-[340px] sm:h-[400px] lg:h-full lg:flex-1 min-h-0 rounded-2xl overflow-hidden border border-black/8"
              style={{ backgroundColor: chapter.leadDress.heroBg }}
            >
              <span
                className="pointer-events-none select-none absolute inset-0 flex flex-col items-center justify-center font-display-hero uppercase text-[14vw] lg:text-[5.5vw] leading-[0.84] text-center opacity-15"
                style={{ color: chapter.leadDress.accentColor }}
              >
                {chapter.leadDress.shortLine1}
                <br />
                {chapter.leadDress.shortLine2}
              </span>

              <img
                src={chapter.leadDress.images.front}
                alt={chapter.leadDress.fullName}
                className="lg:absolute lg:inset-0 relative z-10 w-full h-full object-contain pt-2 pb-1 drop-shadow-[0_22px_36px_rgba(0,0,0,0.16)]"
              />

              {/* Interactive Pulse Hotspots */}
              {chapter.hotspots.map((spot, idx) => {
                const isSelected = idx === activeHotspotIdx;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveHotspotIdx(idx)}
                    aria-label={`Inspect ${spot.title}`}
                    style={{ top: spot.top, left: spot.left }}
                    className="absolute z-25 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-115"
                  >
                    <span
                      className={`absolute inset-0 rounded-full animate-ping opacity-45 ${
                        isSelected ? "bg-[#D9B15F]" : "bg-white"
                      }`}
                    />
                    <span
                      className={`relative w-8 h-8 rounded-full border-2 flex items-center justify-center shadow-md transition-colors ${
                        isSelected
                          ? "bg-[#1A1817] text-[#E5C67D] border-[#E5C67D]"
                          : "bg-white/95 text-[#1A1817] border-white"
                      }`}
                    >
                      <Plus
                        className={`w-4 h-4 transition-transform duration-300 ${
                          isSelected ? "rotate-45" : ""
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Hotspot Inspection Card (cleanly below photo on mobile app, 445px floating overlay on Desktop) */}
            <div
              ref={hotspotCardRef}
              className="lg:absolute lg:bottom-3.5 lg:left-3.5 w-full lg:w-[445px] z-30 p-3.5 md:p-4 rounded-2xl bg-white lg:bg-[#FAF9F6]/96 backdrop-blur-xl border border-black/10 shadow-[0_12px_32px_rgba(0,0,0,0.08)] lg:shadow-[0_20px_50px_rgba(0,0,0,0.16)] flex items-stretch gap-3.5 md:gap-4"
            >
              <div className="w-20 sm:w-24 md:w-28 h-24 sm:h-28 md:h-32 rounded-xl overflow-hidden shrink-0 border border-black/10 bg-[#ECEBE7]">
                <img
                  src={activeHotspot.thumb}
                  alt={activeHotspot.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-[0.12em] text-white truncate"
                      style={{ backgroundColor: chapter.leadDress.accentColor }}
                    >
                      Hotspot 0{activeHotspotIdx + 1} · {activeHotspot.technique}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label="Previous hotspot"
                        onClick={() =>
                          setActiveHotspotIdx(
                            (activeHotspotIdx - 1 + chapter.hotspots.length) %
                              chapter.hotspots.length
                          )
                        }
                        className="w-6 h-6 rounded-full border border-black/12 bg-white hover:bg-black/5 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next hotspot"
                        onClick={() =>
                          setActiveHotspotIdx(
                            (activeHotspotIdx + 1) % chapter.hotspots.length
                          )
                        }
                        className="w-6 h-6 rounded-full border border-black/12 bg-white hover:bg-black/5 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <h4 className="font-editorial text-lg sm:text-xl md:text-2xl font-semibold text-[#1A1817] leading-tight mt-1.5">
                    {activeHotspot.title}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-[#554F4B] leading-snug mt-1">
                    {activeHotspot.detail}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-black/8 mt-2">
                  <div className="flex items-center gap-1.5">
                    {chapter.hotspots.map((s, i) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveHotspotIdx(i)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          i === activeHotspotIdx ? "w-5 bg-[#1A1817]" : "w-1.5 bg-black/20"
                        }`}
                        aria-label={`Select hotspot ${i + 1}`}
                      />
                    ))}
                  </div>
                  <Link
                    href={`/dresses/${chapter.leadDress.slug}`}
                    className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0B5C3C] hover:underline"
                  >
                    Inspect Suit →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Top Bundle Configurator + Bottom New Conceptual Look 1 / 2 / 3 Runway Deck */}
          <div className="lg:col-span-6 lg:h-full min-h-0 flex flex-col justify-between gap-2.5">
            {/* Top: Complete Look Bundle */}
            <div className="shrink-0 space-y-2 p-3 rounded-2xl bg-[#ECEBE7]/55 border border-black/8">
              <div className="flex items-center justify-between">
                <div>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#0B5C3C]">
                    <Sparkles className="w-3 h-3" />
                    <span>Styled For {chapter.season}</span>
                  </span>
                  <h3 className="font-editorial text-xl xl:text-2xl font-semibold text-[#1A1817] leading-tight">
                    Buy the Complete Look
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-[#6C6560]">
                  {includeCompanion ? "2 Coordinated Pieces" : "1 Lead Piece"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 sm:p-2.5 rounded-xl bg-white border border-black/10 flex flex-col sm:flex-row items-start sm:items-center gap-2">
                  <img
                    src={chapter.leadDress.images.front}
                    alt={chapter.leadDress.fullName}
                    className="w-full sm:w-10 h-16 sm:h-12 object-contain rounded-lg bg-[#ECEBE7]/60 shrink-0"
                  />
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#0B5C3C]">
                        Primary
                      </span>
                      <Check className="w-3.5 h-3.5 text-[#0B5C3C] shrink-0 sm:hidden" />
                    </div>
                    <Link
                      href={`/dresses/${chapter.leadDress.slug}`}
                      className="block font-editorial text-sm font-semibold text-[#1A1817] hover:underline truncate"
                    >
                      {chapter.leadDress.fullName}
                    </Link>
                    <p className="text-[11px] font-bold text-[#1A1817]">
                      {formatPrice(chapter.leadDress.price)}
                    </p>
                  </div>
                  <Check className="hidden sm:block w-4 h-4 text-[#0B5C3C] shrink-0" />
                </div>

                <label className="p-2 sm:p-2.5 rounded-xl bg-white border border-black/10 flex flex-col sm:flex-row items-start sm:items-center gap-2 cursor-pointer hover:border-black/25 transition-colors">
                  <img
                    src={chapter.companionDress.images.front}
                    alt={chapter.companionDress.fullName}
                    className="w-full sm:w-10 h-16 sm:h-12 object-contain rounded-lg bg-[#ECEBE7]/60 shrink-0"
                  />
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#6C6560]">
                        Sister Suit
                      </span>
                      <input
                        type="checkbox"
                        checked={includeCompanion}
                        onChange={(e) => setIncludeCompanion(e.target.checked)}
                        className="w-3.5 h-3.5 accent-[#0B5C3C] cursor-pointer sm:hidden"
                      />
                    </div>
                    <p className="font-editorial text-sm font-semibold text-[#1A1817] truncate">
                      {chapter.companionDress.fullName}
                    </p>
                    <p className="text-[11px] font-bold text-[#1A1817]">
                      + {formatPrice(chapter.companionDress.price)}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeCompanion}
                    onChange={(e) => setIncludeCompanion(e.target.checked)}
                    className="hidden sm:block w-4 h-4 accent-[#0B5C3C] cursor-pointer shrink-0"
                  />
                </label>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-0.5">
                <div className="grid grid-cols-5 gap-1 sm:w-48 shrink-0">
                  {SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setLeadSize(sz)}
                      className={`py-1.5 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
                        leadSize === sz
                          ? "bg-[#1A1817] text-white border-[#1A1817]"
                          : "bg-white text-[#1A1817] border-black/12 hover:border-black/30"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleBuyLook}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0B5C3C] hover:bg-[#08472E] text-white text-[11px] font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] cursor-pointer"
                >
                  {addedLook ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
                  <span>
                    {addedLook
                      ? "Look Added to Bag"
                      : `Shop This Look (${formatPrice(bundleTotal)})`}
                  </span>
                </button>
              </div>
            </div>

            {/* Bottom: New Conceptual Asymmetric Look 01.1 / 01.2 / 01.3 Runway Archive Deck */}
            <div className="flex-1 min-h-0 flex flex-col gap-2">
              <div className="shrink-0 flex items-center justify-between px-1">
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#6C6560]">
                  Chapter {chapter.number} · Coordinated Runway Trio
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1A1817]">
                  Select Card to Inspect
                </span>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-3 lg:grid-rows-1 gap-2 sm:gap-2.5">
                {chapterDresses.map((dress, idx) => (
                  <div
                    key={dress.id}
                    onClick={() => requestInspectDress(dress.id)}
                    className="
                      group relative rounded-2xl overflow-hidden border border-black/10
                      cursor-pointer flex flex-col justify-between h-[170px] sm:h-[210px] lg:h-full min-h-0
                      transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(0,0,0,0.12)]
                    "
                    style={{ backgroundColor: dress.heroBg }}
                  >
                    {/* Oversized Editorial Watermark Index */}
                    <span
                      className="pointer-events-none select-none absolute -top-3 right-2 font-display-hero text-5xl leading-none opacity-12 group-hover:opacity-24 transition-opacity"
                      style={{ color: dress.accentColor }}
                    >
                      0{idx + 1}
                    </span>

                    {/* Diagonal Vertical Runway Tag */}
                    <div className="shrink-0 relative z-20 p-2 flex items-center justify-between">
                      <span
                        className="px-2 py-0.5 rounded-full text-[9px] font-bold tracking-[0.14em] text-white"
                        style={{ backgroundColor: dress.accentColor }}
                      >
                        LOOK {chapter.number}.{idx + 1}
                      </span>
                      <Link
                        href={`/dresses/${dress.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`View ${dress.fullName}`}
                        className="w-6 h-6 rounded-full bg-white/90 text-[#1A1817] hover:bg-[#1A1817] hover:text-white flex items-center justify-center transition-colors shadow-2xs"
                      >
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    </div>

                    {/* Silhouette Cutout (absolute inset-0 keeps image strictly sized inside grid track!) */}
                    <div className="relative z-10 flex-1 min-h-0 overflow-hidden px-1">
                      <img
                        src={dress.images.angle}
                        alt={dress.fullName}
                        className="lg:absolute lg:inset-0 w-full h-full object-contain object-bottom transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    {/* Architectural Bottom Dark Trim Caption */}
                    <div className="shrink-0 relative z-20 bg-[#191716]/94 backdrop-blur-md text-white px-2.5 py-1.5 flex items-center justify-between gap-2 transition-colors group-hover:bg-[#191716]">
                      <div className="min-w-0">
                        <p className="font-editorial text-sm font-medium leading-tight truncate">
                          {dress.shortLine1} {dress.shortLine2}
                        </p>
                        <p className="text-[10px] text-[#E5C67D] font-bold">
                          {formatPrice(dress.price)}
                        </p>
                      </div>
                      <span className="text-[9px] uppercase tracking-[0.14em] text-white/70 shrink-0 group-hover:text-white">
                        View →
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
