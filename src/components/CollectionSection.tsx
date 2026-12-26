"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Eye,
  Heart,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { DRESSES, SIZES, type DressProduct } from "@/data/dresses";
import { useStore, type CollectionCategory, type DressSize } from "@/context/StoreContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

const CATEGORIES: CollectionCategory[] = [
  "All",
  "Festive Silk",
  "Bandhani Craft",
  "Chikankari & Ivory",
  "Mirror & Zari",
];

type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

const SORT_LABELS: Record<SortKey, string> = {
  featured: "Featured Runway",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  rating: "Highest Rated",
};

export default function CollectionSection({ fullCatalog = false }: { fullCatalog?: boolean }) {
  const {
    addToCart,
    wishlist,
    toggleWishlist,
    requestInspectDress,
    triggerBagFlight,
    activeCategory,
    setActiveCategory,
    collectionVariants,
    setCollectionVariant,
    formatPrice,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [sortOpen, setSortOpen] = useState(false);
  const [cardSizes, setCardSizes] = useState<Record<number, DressSize>>({});
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const filterTrackRef = useRef<HTMLDivElement>(null);
  const filterPillRef = useRef<HTMLDivElement>(null);
  const filterBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const cardStageRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const heartRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const sortMenuRef = useRef<HTMLDivElement>(null);
  const sortDropdownWrapRef = useRef<HTMLDivElement>(null);

  // Strictly 8 products on Homepage Featured section; all 10 on full /collection route
  const sourceDresses = useMemo(
    () => (fullCatalog ? DRESSES : DRESSES.slice(0, 8)),
    [fullCatalog]
  );

  // Animated Sort Dropdown Open / Close
  useEffect(() => {
    if (!sortMenuRef.current) return;
    if (sortOpen) {
      gsap.set(sortMenuRef.current, { display: "block" });
      gsap.fromTo(
        sortMenuRef.current,
        { y: -8, opacity: 0, scaleY: 0.9, transformOrigin: "top right" },
        { y: 0, opacity: 1, scaleY: 1, duration: 0.26, ease: "power3.out" }
      );
    } else {
      gsap.to(sortMenuRef.current, {
        y: -6,
        opacity: 0,
        scaleY: 0.92,
        duration: 0.18,
        ease: "power2.in",
        onComplete: () => {
          if (sortMenuRef.current) gsap.set(sortMenuRef.current, { display: "none" });
        },
      });
    }
  }, [sortOpen]);

  // Close sort dropdown on outside click
  useEffect(() => {
    if (!sortOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!sortDropdownWrapRef.current?.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [sortOpen]);

  const moveFilterPill = useCallback((cat: string) => {
    const track = filterTrackRef.current;
    const pill = filterPillRef.current;
    const btn = filterBtnRefs.current[cat];
    if (!track || !pill || !btn) return;
    const trackRect = track.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();

    gsap.to(pill, {
      x: btnRect.left - trackRect.left + track.scrollLeft,
      y: btnRect.top - trackRect.top,
      width: btnRect.width,
      height: btnRect.height,
      opacity: 1,
      duration: 0.42,
      ease: "back.out(1.45)",
      overwrite: "auto",
    });
  }, []);

  useEffect(() => {
    moveFilterPill(activeCategory);
    const onResize = () => moveFilterPill(activeCategory);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeCategory, moveFilterPill]);

  const filteredDresses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = sourceDresses.filter((d) => {
      if (activeCategory !== "All" && d.category !== activeCategory) return false;
      if (!q) return true;
      return (
        d.fullName.toLowerCase().includes(q) ||
        d.subtitle.toLowerCase().includes(q) ||
        d.fabric.toLowerCase().includes(q) ||
        d.craft.toLowerCase().includes(q) ||
        d.swatchName.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      );
    });

    if (sortBy === "price-asc") return [...base].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") return [...base].sort((a, b) => b.price - a.price);
    if (sortBy === "rating") return [...base].sort((a, b) => b.rating - a.rating);
    return base;
  }, [sourceDresses, activeCategory, searchQuery, sortBy]);

  useGSAP(
    () => {
      if (!gridRef.current) return;
      const cards = gridRef.current.querySelectorAll(".collection-card");
      if (cards.length === 0) return;

      gsap.fromTo(
        cards,
        { y: 10, opacity: 0.58, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.28,
          stagger: 0.015,
          ease: "power3.out",
          overwrite: "auto",
        }
      );
    },
    { scope: sectionRef, dependencies: [activeCategory, sortBy, searchQuery] }
  );

  const handleQuickAdd = (slotDressId: number, activeDress: DressProduct) => {
    const size = cardSizes[slotDressId] ?? "M";
    addToCart(activeDress.id, size, 1);
    triggerBagFlight(activeDress, cardStageRefs.current[slotDressId] ?? null, "collection");
    const key = `${slotDressId}-${activeDress.id}`;
    setJustAddedKey(key);
    window.setTimeout(() => setJustAddedKey(null), 1500);
  };

  const handleHeartClick = (slotDressId: number, activeDressId: number) => {
    toggleWishlist(activeDressId);
    const btn = heartRefs.current[slotDressId];
    if (btn) {
      gsap.fromTo(
        btn,
        { scale: 1 },
        { scale: 1.32, duration: 0.22, yoyo: true, repeat: 1, ease: "back.out(2.2)" }
      );
    }
  };

  const handleSwatchSwitch = (slotDressId: number, targetVariantId: number) => {
    setCollectionVariant(slotDressId, targetVariantId);
    const stageEl = cardStageRefs.current[slotDressId];
    if (stageEl) {
      gsap.fromTo(
        stageEl,
        { scale: 0.96 },
        { scale: 1, duration: 0.42, ease: "back.out(1.6)" }
      );
    }
  };

  return (
    <section
      ref={sectionRef}
      id="collection"
      className={`relative w-full bg-[#ECEBE7] border-t border-black/8 px-4 sm:px-5 md:px-12 ${
        fullCatalog
          ? "scroll-mt-24 pt-24 sm:pt-28 md:pt-32 pb-16 md:pb-20"
          : "lg:h-dvh lg:overflow-hidden py-12 md:py-14 lg:py-0 lg:pt-[86px] lg:pb-4 flex flex-col justify-between"
      }`}
    >
      <div
        className={`max-w-[1440px] w-full mx-auto ${
          fullCatalog ? "space-y-8" : "flex-1 min-h-0 flex flex-col justify-between gap-2.5"
        }`}
      >
        {/* Heading + Magnetic Category Rail + Search + Animated Dropdown in Clean Top Band */}
        <div className="shrink-0 space-y-2.5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#751524] mb-1">
                <Sparkles className="w-3 h-3" />
                <span>
                  {fullCatalog ? "Complete Couture Archive" : "Featured Drops · 8 Bestsellers"}
                </span>
              </div>
              <h2
                className={`font-editorial font-medium leading-[1.03] tracking-tight text-[#1A1817] ${
                  fullCatalog ? "text-4xl md:text-5xl" : "text-2xl md:text-4xl"
                }`}
              >
                {fullCatalog
                  ? "Ten silhouettes crafted in silk, mirror, and hand-tied dye."
                  : "Eight signature silhouettes ready for instant dispatch."}
              </h2>
            </div>

            {!fullCatalog && (
              <Link
                href="/collection"
                className="group self-start md:self-end inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/85 hover:bg-white border border-black/10 text-[10px] font-bold uppercase tracking-[0.18em] text-[#1A1817] transition-all shadow-xs shrink-0"
              >
                <span>Shop All 10 Pieces</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            )}
          </div>

          {/* Search & Magnetic Filter Toolbar (Mobile App single-line pill rail + side-by-side Search/Sort) */}
          <div className="p-2 md:p-2.5 rounded-2xl bg-[#FAF9F6]/90 border border-black/8 shadow-[0_8px_24px_rgba(0,0,0,0.03)] flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-2">
            <div
              ref={filterTrackRef}
              className="relative flex items-center gap-1 p-0.5 overflow-x-auto no-scrollbar whitespace-nowrap"
            >
              <div
                ref={filterPillRef}
                className="pointer-events-none absolute top-0 left-0 rounded-full bg-[#1A1817] opacity-0 shadow-xs"
              />
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    ref={(el) => {
                      filterBtnRefs.current[cat] = el;
                    }}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`relative z-10 shrink-0 px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] font-medium tracking-[0.03em] transition-colors cursor-pointer ${
                      active ? "text-white" : "text-[#49433E] hover:text-[#1A1817]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0 sm:w-56">
                <Search className="w-3.5 h-3.5 text-[#6C6560] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search silhouettes by fabric, craft or hue"
                  placeholder="Search silk, chikankari..."
                  className="w-full h-9 md:h-8 pl-8 pr-7 rounded-full bg-white border border-black/10 text-[11px] text-[#1A1817] placeholder:text-[#8A837C] focus:outline-none focus:border-[#0B5C3C] transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search query"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-black/8 flex items-center justify-center text-[#1A1817] cursor-pointer hover:scale-110 transition-transform"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>

              {/* GSAP Animated Luxury Sort Dropdown */}
              <div ref={sortDropdownWrapRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setSortOpen((v) => !v)}
                  aria-label="Sort archive pieces"
                  aria-expanded={sortOpen}
                  className="h-9 md:h-8 px-3 rounded-full bg-white border border-black/10 hover:border-black/30 text-[11px] font-medium text-[#1A1817] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <SlidersHorizontal className="w-3 h-3 text-[#6C6560]" />
                  <span className="hidden sm:inline">{SORT_LABELS[sortBy]}</span>
                  <span className="sm:hidden">Sort</span>
                  <ChevronDown
                    className={`w-3 h-3 text-[#6C6560] transition-transform duration-300 ${
                      sortOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  ref={sortMenuRef}
                  style={{ display: "none" }}
                  className="absolute right-0 mt-1.5 w-48 z-40 rounded-2xl bg-[#FAF9F6] border border-black/12 shadow-[0_18px_40px_rgba(0,0,0,0.14)] p-1.5 space-y-0.5"
                >
                  {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => {
                    const active = key === sortBy;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setSortBy(key);
                          setSortOpen(false);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-left text-[11px] flex items-center justify-between cursor-pointer transition-colors ${
                          active
                            ? "bg-[#1A1817] text-white font-semibold"
                            : "text-[#49433E] hover:bg-black/5"
                        }`}
                      >
                        <span>{SORT_LABELS[key]}</span>
                        {active && <Check className="w-3 h-3 text-[#E5C67D]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 8-Card 100dvh Grid on Home, Full Scrollable Grid on /collection */}
        {filteredDresses.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-10 rounded-3xl bg-[#FAF9F6] border border-black/8 text-center space-y-3">
            <h3 className="font-editorial text-3xl text-[#1A1817]">
              No matching garments found
            </h3>
            <p className="text-xs text-[#6C6560] max-w-md mx-auto">
              Reset filters or browse the full archive to explore every colorway.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("All");
                setSortBy("featured");
              }}
              className="px-6 py-2.5 rounded-full bg-[#1A1817] text-white text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            ref={gridRef}
            className={`grid grid-cols-2 lg:grid-cols-4 ${
              fullCatalog ? "gap-3 sm:gap-6" : "flex-1 min-h-0 lg:grid-rows-2 gap-2.5 sm:gap-3.5"
            }`}
          >
            {filteredDresses.map((slotDress, idx) => {
              const activeVariantId = collectionVariants[slotDress.id] ?? slotDress.id;
              const displayDress =
                DRESSES.find((d) => d.id === activeVariantId) ?? slotDress;

              const cardSwatches = [
                slotDress,
                DRESSES[(idx + 2) % DRESSES.length],
                DRESSES[(idx + 5) % DRESSES.length],
                DRESSES[(idx + 7) % DRESSES.length],
              ].filter((v, pos, arr) => arr.findIndex((x) => x.id === v.id) === pos);

              const chosenSize = cardSizes[slotDress.id] ?? "M";
              const saved = wishlist.includes(displayDress.id);
              const isAdded = justAddedKey === `${slotDress.id}-${displayDress.id}`;

              return (
                <article
                  key={slotDress.id}
                  className={`collection-card group flex flex-col rounded-2xl md:rounded-3xl bg-[#FAF9F6] border border-black/8 overflow-hidden shadow-[0_6px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_18px_42px_rgba(0,0,0,0.09)] transition-all duration-400 hover:-translate-y-0.5 ${
                    fullCatalog ? "" : "h-full min-h-0"
                  }`}
                >
                  {/* Visual Stage */}
                  <div
                    ref={(el) => {
                      cardStageRefs.current[slotDress.id] = el;
                    }}
                    className={`relative overflow-hidden cursor-pointer transition-colors duration-500 ${
                      fullCatalog ? "aspect-[3/4]" : "h-[195px] sm:h-[245px] lg:h-auto lg:flex-1 min-h-0"
                    }`}
                    style={{ backgroundColor: displayDress.heroBg }}
                    onClick={() => requestInspectDress(displayDress.id)}
                  >
                    <span
                      className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display-hero uppercase text-2xl sm:text-4xl leading-[0.88] opacity-15 select-none px-1 transition-colors duration-500"
                      style={{ color: displayDress.accentColor }}
                    >
                      {displayDress.shortLine1}
                      <br />
                      {displayDress.shortLine2}
                    </span>

                    <img
                      src={displayDress.images.front}
                      alt={displayDress.fullName}
                      className="lg:absolute lg:inset-0 relative z-10 w-full h-full object-contain object-bottom pt-2 transition-all duration-700 ease-out group-hover:opacity-0 group-hover:scale-105"
                    />
                    <img
                      src={displayDress.images.angle}
                      alt={`${displayDress.fullName} alternate angle`}
                      className="absolute inset-0 z-10 w-full h-full object-contain object-bottom pt-2 opacity-0 scale-95 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-105"
                    />

                    {/* Top badges & Wishlist Heart */}
                    <div className="absolute top-2 inset-x-2 sm:top-2.5 sm:inset-x-2.5 z-20 flex items-center justify-between gap-1">
                      <span
                        className="px-1.5 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-semibold uppercase tracking-[0.1em] text-white truncate max-w-[92px] sm:max-w-none"
                        style={{ backgroundColor: displayDress.accentColor }}
                      >
                        {displayDress.category}
                      </span>
                      <button
                        ref={(el) => {
                          heartRefs.current[slotDress.id] = el;
                        }}
                        type="button"
                        aria-label={`Save ${displayDress.fullName} to wishlist`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleHeartClick(slotDress.id, displayDress.id);
                        }}
                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/88 backdrop-blur-sm flex items-center justify-center shadow-xs hover:scale-110 transition-transform cursor-pointer shrink-0"
                      >
                        <Heart
                          className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                            saved ? "fill-[#751524] text-[#751524]" : "text-[#1A1817]"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Hover View Product CTA (Desktop Hover) */}
                    <div className="hidden md:flex absolute bottom-2 inset-x-2 z-20 items-center justify-center gap-1.5 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#1A1817]/88 text-white text-[9px] font-semibold uppercase tracking-[0.12em] backdrop-blur-md shadow-xs">
                        <Eye className="w-2.5 h-2.5" />
                        <span>View Product</span>
                        <ArrowUpRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </div>

                  {/* Card Details, Swatches & Quick Add */}
                  <div className="shrink-0 p-2.5 sm:p-3 flex flex-col justify-between gap-1.5 sm:gap-2 bg-[#FAF9F6]">
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <Link
                          href={`/dresses/${displayDress.slug}`}
                          className="font-editorial text-sm sm:text-lg font-semibold text-[#1A1817] leading-tight hover:underline truncate"
                        >
                          {displayDress.fullName}
                        </Link>
                        <span className="text-[11px] sm:text-xs font-bold text-[#1A1817] shrink-0">
                          {formatPrice(displayDress.price)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-1 mt-1 sm:mt-1.5">
                        <div className="flex items-center gap-1 sm:gap-1.5">
                          {cardSwatches.map((sw) => {
                            const isSw = sw.id === displayDress.id;
                            return (
                              <button
                                key={sw.id}
                                type="button"
                                title={`Preview ${sw.fullName} (${sw.swatchName})`}
                                aria-label={`Select colorway ${sw.swatchName}`}
                                onClick={() => handleSwatchSwitch(slotDress.id, sw.id)}
                                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border transition-transform cursor-pointer ${
                                  isSw
                                    ? "ring-1 ring-offset-1 ring-[#1A1817] scale-115"
                                    : "border-black/20 hover:scale-115"
                                }`}
                                style={{ backgroundColor: sw.swatchHex }}
                              />
                            );
                          })}
                        </div>
                        <span
                          className="text-[9px] sm:text-[10px] font-bold"
                          style={{ color: displayDress.accentColor }}
                        >
                          {displayDress.discountPercent}% OFF
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1 sm:space-y-1.5 pt-1 border-t border-black/6">
                      <div className="hidden md:flex items-center gap-1">
                        {SIZES.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              setCardSizes((prev) => ({ ...prev, [slotDress.id]: sz }))
                            }
                            className={`flex-1 py-0.5 rounded text-[9px] font-semibold tracking-wider transition-all cursor-pointer active:scale-95 ${
                              chosenSize === sz
                                ? "bg-[#1A1817] text-white"
                                : "bg-[#ECEBE7]/80 text-[#49433E] hover:bg-[#ECEBE7]"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleQuickAdd(slotDress.id, displayDress)}
                        className="w-full py-1.5 rounded-xl text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] flex items-center justify-center gap-1 transition-all active:scale-[0.98] cursor-pointer"
                        style={{
                          backgroundColor: isAdded ? "#0B5C3C" : "#1A1817",
                          color: "#FFFFFF",
                        }}
                      >
                        {isAdded ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <ShoppingBag className="w-3 h-3" />
                        )}
                        {isAdded ? (
                          <span>Added</span>
                        ) : (
                          <>
                            <span className="md:hidden">Quick Add</span>
                            <span className="hidden md:inline">Quick Add · {chosenSize}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
