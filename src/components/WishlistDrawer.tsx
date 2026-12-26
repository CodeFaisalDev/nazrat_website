"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, Heart, ShoppingBag, Sparkles, Trash2, X } from "lucide-react";
import { SIZES } from "@/data/dresses";
import { useStore, type DressSize } from "@/context/StoreContext";
import BrandLogo from "@/components/BrandLogo";

export default function WishlistDrawer() {
  const {
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
    triggerBagFlight,
    formatPrice,
    getDressById,
    requestInspectDress,
  } = useStore();

  const [selectedSizes, setSelectedSizes] = useState<Record<number, DressSize>>({});
  const [movedId, setMovedId] = useState<number | null>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});

  React.useEffect(() => {
    if (!isWishlistOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsWishlistOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isWishlistOpen, setIsWishlistOpen]);

  const handleAnimatedDeleteWish = (id: number) => {
    const el = cardRefs.current[id];
    if (!el) {
      toggleWishlist(id);
      return;
    }
    gsap.to(el, {
      x: 34,
      opacity: 0,
      height: 0,
      paddingTop: 0,
      paddingBottom: 0,
      marginBottom: 0,
      duration: 0.3,
      ease: "power3.in",
      onComplete: () => toggleWishlist(id),
    });
  };

  useEffect(() => {
    if (!backdropRef.current || !drawerRef.current) return;

    if (isWishlistOpen) {
      gsap.set(backdropRef.current, { display: "block" });
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.34 });
      gsap.fromTo(
        drawerRef.current,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.46, ease: "power3.out" }
      );
      if (listRef.current) {
        const items = listRef.current.querySelectorAll(".wishlist-card");
        gsap.fromTo(
          items,
          { x: 24, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: "power3.out", delay: 0.1 }
        );
      }
    } else {
      gsap.to(backdropRef.current, {
        opacity: 0,
        duration: 0.28,
        onComplete: () => {
          if (backdropRef.current) gsap.set(backdropRef.current, { display: "none" });
        },
      });
      gsap.to(drawerRef.current, {
        xPercent: 100,
        duration: 0.36,
        ease: "power3.in",
      });
    }
  }, [isWishlistOpen]);

  const handleMoveToBag = (dressId: number) => {
    const dress = getDressById(dressId);
    if (!dress) return;
    const sz = selectedSizes[dressId] ?? "M";
    addToCart(dressId, sz, 1);
    triggerBagFlight(dress, thumbRefs.current[dressId] ?? null, "collection");
    setMovedId(dressId);
    window.setTimeout(() => setMovedId(null), 1400);
  };

  return (
    <div
      ref={backdropRef}
      style={{ display: "none" }}
      onClick={() => setIsWishlistOpen(false)}
      className="fixed inset-0 z-[58] bg-black/40 backdrop-blur-xs"
      aria-hidden={!isWishlistOpen}
    >
      <aside
        ref={drawerRef}
        onClick={(e) => e.stopPropagation()}
        className="fixed top-0 right-0 bottom-0 w-full max-w-[440px] bg-[#FAF9F6] shadow-[-24px_0_60px_rgba(0,0,0,0.2)] flex flex-col border-l border-black/10"
      >
        <div className="px-6 py-5 border-b border-black/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-9 w-auto" />
            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-[#1A1817]">
                Saved Pieces ({wishlist.length})
              </h2>
              <p className="text-[11px] text-[#6C6560]">Private Atelier Edit</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            aria-label="Close saved pieces"
            className="w-8 h-8 rounded-full border border-black/12 flex items-center justify-center hover:bg-black/5 hover:rotate-90 transition-all duration-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div ref={listRef} className="flex-1 overflow-y-auto px-6 py-6 panel-scroll">
          {wishlist.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-12">
              <div className="w-16 h-16 rounded-full bg-[#ECEBE7] flex items-center justify-center text-[#751524] mb-4">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="font-editorial text-2xl font-semibold text-[#1A1817]">
                No saved silhouettes yet
              </h3>
              <p className="text-xs text-[#6C6560] mt-2 max-w-xs leading-relaxed">
                Tap the heart icon on any runway piece or archive suit to curate your personal Nazarat edit.
              </p>
              <Link
                href="/collection"
                onClick={() => setIsWishlistOpen(false)}
                className="mt-6 px-6 py-2.5 rounded-full bg-[#1A1817] text-white text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:brightness-110 transition-all"
              >
                <span>Explore Archive</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {wishlist.map((id) => {
                const dress = getDressById(id);
                if (!dress) return null;
                const chosenSize = selectedSizes[id] ?? "M";
                const isMoved = movedId === id;

                return (
                  <div
                    key={id}
                    ref={(el) => {
                      cardRefs.current[id] = el;
                    }}
                    className="wishlist-card overflow-hidden p-3.5 rounded-2xl bg-white border border-black/8 flex gap-4 shadow-[0_6px_20px_rgba(0,0,0,0.03)]"
                  >
                    <div
                      ref={(el) => {
                        thumbRefs.current[id] = el;
                      }}
                      onClick={() => {
                        setIsWishlistOpen(false);
                        requestInspectDress(id);
                      }}
                      className="w-20 h-26 rounded-xl overflow-hidden shrink-0 cursor-pointer group"
                      style={{ backgroundColor: dress.heroBg }}
                    >
                      <img
                        src={dress.images.front}
                        alt={dress.fullName}
                        className="w-full h-full object-contain pt-1 transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/dresses/${dress.slug}`}
                            onClick={() => setIsWishlistOpen(false)}
                            className="font-editorial text-lg font-semibold text-[#1A1817] leading-tight hover:underline underline-offset-4"
                          >
                            {dress.fullName}
                          </Link>
                          <p className="text-[11px] text-[#6C6560]">
                            {dress.swatchName} · {formatPrice(dress.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAnimatedDeleteWish(id)}
                          aria-label={`Remove ${dress.fullName} from saved`}
                          className="text-[#8A837C] hover:text-[#751524] hover:scale-110 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-1">
                          {SIZES.map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() =>
                                setSelectedSizes((prev) => ({ ...prev, [id]: sz }))
                              }
                              className={`flex-1 py-1 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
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
                          onClick={() => handleMoveToBag(id)}
                          className="w-full py-2 rounded-xl text-[10px] font-bold uppercase tracking-[0.16em] text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
                          style={{
                            backgroundColor: isMoved ? "#0B5C3C" : dress.accentColor,
                          }}
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>{isMoved ? "Added to Bag" : `Move Size ${chosenSize} to Bag`}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
