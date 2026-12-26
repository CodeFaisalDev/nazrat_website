"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { DRESSES } from "@/data/dresses";
import { useStore } from "@/context/StoreContext";
import BrandLogo from "@/components/BrandLogo";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

export default function CartPageClient() {
  const {
    cart,
    setIsBagOpen,
    firstPurchaseActive,
    setFirstPurchaseActive,
    promoCode,
    setPromoCode,
    updateQuantity,
    removeFromCart,
    addToCart,
    triggerBagFlight,
    totalItems,
    subtotal,
    discountAmount,
    discountedTotal,
    formatPrice,
    getDressById,
  } = useStore();

  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [removingKey, setRemovingKey] = useState<string | null>(null);
  const pageRef = useRef<HTMLElement>(null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const qtyRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const crossRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useGSAP(
    () => {
      if (!pageRef.current) return;
      const cards = pageRef.current.querySelectorAll(".cart-row-enter");
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: "power3.out" }
        );
      }
    },
    { scope: pageRef }
  );

  const handleAnimatedDelete = (dressId: number, size: string, rowKey: string) => {
    if (removingKey === rowKey) return;
    setRemovingKey(rowKey);
    const el = rowRefs.current[rowKey];
    if (!el) {
      removeFromCart(dressId, size as "XS" | "S" | "M" | "L" | "XL");
      setRemovingKey(null);
      return;
    }
    gsap.to(el, {
      x: 36,
      opacity: 0,
      height: 0,
      paddingTop: 0,
      paddingBottom: 0,
      marginBottom: 0,
      duration: 0.34,
      ease: "power3.in",
      onComplete: () => {
        removeFromCart(dressId, size as "XS" | "S" | "M" | "L" | "XL");
        setRemovingKey(null);
      },
    });
  };

  const handleQtyUpdate = (
    dressId: number,
    size: "XS" | "S" | "M" | "L" | "XL",
    nextQty: number,
    rowKey: string
  ) => {
    if (nextQty <= 0) {
      handleAnimatedDelete(dressId, size, rowKey);
      return;
    }
    updateQuantity(dressId, size, nextQty);
    const qtyEl = qtyRefs.current[rowKey];
    if (qtyEl) {
      gsap.fromTo(
        qtyEl,
        { scale: 1.32, y: -4 },
        { scale: 1, y: 0, duration: 0.25, ease: "back.out(2)" }
      );
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promoInput.trim().toUpperCase();
    if (!clean) {
      setPromoCode("");
      setFirstPurchaseActive(false);
      setPromoFeedback("Privilege code cleared.");
      return;
    }
    if (clean === "FIRST50") {
      setPromoCode("FIRST50");
      setFirstPurchaseActive(true);
      setPromoFeedback("FIRST50 unlocked: 50% First-Order Privilege active.");
    } else if (clean === "ATELIER15") {
      setPromoCode("ATELIER15");
      setFirstPurchaseActive(false);
      setPromoFeedback("ATELIER15 applied: 15% Couture Privilege active.");
    } else {
      setPromoFeedback("Use code FIRST50 (50% off) or ATELIER15 (15% off).");
    }
  };

  const suggested = DRESSES.filter(
    (d) => !cart.some((c) => c.dressId === d.id)
  ).slice(0, 4);

  return (
    <main ref={pageRef} className="w-full pt-28 md:pt-32 pb-20 px-5 md:px-12 bg-[#ECEBE7] min-h-screen">
      <div className="max-w-[1440px] mx-auto space-y-10">
        {/* Header Bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-black/10">
          <div>
            <Link
              href="/collection"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6C6560] hover:text-[#1A1817]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Continue Exploring Archive</span>
            </Link>
            <div className="flex items-center gap-3.5 mt-2">
              <BrandLogo className="h-10 w-auto" />
              <h1 className="font-editorial text-4xl md:text-5xl font-medium text-[#1A1817]">
                Your Couture Bag ({totalItems})
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="px-4 py-2 rounded-full bg-white border border-black/12 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1A1817] hover:bg-white/90 cursor-pointer"
            >
              Open Quick Sidebar
            </button>
            {cart.length > 0 && (
              <Link
                href="/checkout"
                className="px-6 py-2.5 rounded-full bg-[#0B5C3C] hover:bg-[#08472E] text-white text-[11px] font-bold uppercase tracking-[0.18em] inline-flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <span>Checkout Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="p-14 rounded-3xl bg-[#FAF9F6] border border-black/8 text-center space-y-4">
            <img
              src="/assets/bag.webp"
              alt="Empty Nazarat Signature Bag"
              className="w-40 h-40 object-contain mx-auto drop-shadow-[0_14px_24px_rgba(0,0,0,0.14)]"
            />
            <h2 className="font-editorial text-3xl font-semibold text-[#1A1817]">
              Your Atelier Bag Is Currently Empty
            </h2>
            <p className="text-xs md:text-sm text-[#6C6560] max-w-md mx-auto">
              Browse the curated archive or scroll through our runway suits to select handcrafted silhouettes.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                href="/collection"
                className="px-7 py-3 rounded-full bg-[#1A1817] text-white text-xs font-bold uppercase tracking-[0.18em]"
              >
                Browse All 10 Suits
              </Link>
              <Link
                href="/"
                className="px-7 py-3 rounded-full bg-white border border-black/15 text-[#1A1817] text-xs font-bold uppercase tracking-[0.18em]"
              >
                Return to Runway
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Itemized Bag Rows + Cross-Sell */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item, idx) => {
                const dress = getDressById(item.dressId);
                if (!dress) return null;
                const rowKey = `${item.dressId}-${item.size}-${idx}`;

                return (
                  <div
                    key={rowKey}
                    ref={(el) => {
                      rowRefs.current[rowKey] = el;
                    }}
                    className="cart-row-enter overflow-hidden rounded-3xl bg-[#FAF9F6] border border-black/8 p-4 md:p-5 flex flex-col sm:flex-row gap-5 shadow-[0_8px_24px_rgba(0,0,0,0.03)]"
                  >
                    <Link
                      href={`/dresses/${dress.slug}`}
                      className="w-full sm:w-28 h-36 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center group"
                      style={{ backgroundColor: dress.heroBg }}
                    >
                      <img
                        src={dress.images.front}
                        alt={dress.fullName}
                        className="w-full h-full object-contain pt-2 transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>

                    <div className="flex-1 flex flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6C6560]">
                            {dress.category} · {dress.swatchName}
                          </span>
                          <Link
                            href={`/dresses/${dress.slug}`}
                            className="block font-editorial text-2xl font-semibold text-[#1A1817] hover:underline mt-0.5"
                          >
                            {dress.fullName}
                          </Link>
                          <p className="text-xs text-[#554F4B] mt-0.5">
                            Size <strong>{item.size}</strong>
                            {item.customFit && " · Custom Tailored Notes Attached"}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAnimatedDelete(item.dressId, item.size, rowKey)}
                          aria-label={`Remove ${dress.fullName}`}
                          className="w-9 h-9 rounded-full border border-black/10 bg-white flex items-center justify-center text-[#8A837C] hover:text-[#751524] hover:border-[#751524]/30 hover:scale-105 transition-all cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-black/8">
                        <div className="flex items-center border border-black/15 rounded-xl bg-white px-1.5 h-10">
                          <button
                            type="button"
                            onClick={() =>
                              handleQtyUpdate(item.dressId, item.size, item.quantity - 1, rowKey)
                            }
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-black/5 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span
                            ref={(el) => {
                              qtyRefs.current[rowKey] = el;
                            }}
                            className="w-8 text-center text-xs font-bold text-[#1A1817]"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleQtyUpdate(item.dressId, item.size, item.quantity + 1, rowKey)
                            }
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-black/5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-base font-bold text-[#1A1817]">
                            {formatPrice(dress.price * item.quantity)}
                          </p>
                          <p className="text-[11px] text-[#8A837C] line-through">
                            {formatPrice(dress.mrp * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Cross-Sell Trousseau Ribbon */}
              {suggested.length > 0 && (
                <div className="pt-6 space-y-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#1A1817]">
                    Complete Your Trousseau
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {suggested.map((d) => (
                      <div
                        key={d.id}
                        ref={(el) => {
                          crossRefs.current[d.id] = el;
                        }}
                        className="rounded-2xl bg-[#FAF9F6] border border-black/8 overflow-hidden flex flex-col"
                      >
                        <Link
                          href={`/dresses/${d.slug}`}
                          className="aspect-[3/4] pt-2 overflow-hidden"
                          style={{ backgroundColor: d.heroBg }}
                        >
                          <img
                            src={d.images.front}
                            alt={d.fullName}
                            className="w-full h-full object-contain object-bottom hover:scale-105 transition-transform duration-500"
                          />
                        </Link>
                        <div className="p-3 space-y-2">
                          <p className="font-editorial text-base font-semibold text-[#1A1817] truncate">
                            {d.fullName}
                          </p>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#1A1817]">
                              {formatPrice(d.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                addToCart(d.id, "M", 1);
                                triggerBagFlight(d, crossRefs.current[d.id] ?? null, "collection");
                              }}
                              className="px-2.5 py-1 rounded-full bg-[#1A1817] text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer hover:bg-[#0B5C3C] transition-colors"
                            >
                              + Add M
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Sticky Bag Summary & Proceed to Checkout Page */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28 rounded-3xl bg-[#FAF9F6] border border-black/10 p-6 md:p-7 shadow-[0_16px_44px_rgba(0,0,0,0.05)] space-y-5">
              <div className="p-4 rounded-2xl bg-[#0B5C3C]/8 border border-[#0B5C3C]/20 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#0B5C3C]" />
                    <span className="text-xs font-bold text-[#0B5C3C]">
                      First Purchase 50% Privilege
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={firstPurchaseActive}
                    onChange={(e) => {
                      setFirstPurchaseActive(e.target.checked);
                      setPromoCode(e.target.checked ? "FIRST50" : "");
                    }}
                    className="w-4 h-4 accent-[#0B5C3C] cursor-pointer"
                  />
                </div>
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#6C6560] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Code FIRST50"
                      className="w-full h-9 pl-8 pr-2 rounded-xl bg-white border border-black/12 text-xs uppercase font-semibold focus:outline-none focus:border-[#0B5C3C]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 h-9 rounded-xl bg-[#1A1817] text-white text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {promoFeedback && (
                  <p className="text-[11px] font-medium text-[#0B5C3C] flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>{promoFeedback}</span>
                  </p>
                )}
              </div>

              <div className="space-y-2.5 text-xs pt-1">
                <div className="flex justify-between text-[#6C6560]">
                  <span>Ensemble Subtotal</span>
                  <span className="font-semibold text-[#1A1817]">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#6C6560]">
                  <span>Insured Express Shipping</span>
                  <span className="font-semibold text-[#0B5C3C]">Complimentary</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between font-semibold text-[#0B5C3C]">
                    <span>Privilege Savings</span>
                    <span>−{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold text-[#1A1817] pt-3 border-t border-black/10">
                  <span>Estimated Total</span>
                  <span>{formatPrice(discountedTotal)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="w-full py-4 rounded-xl bg-[#0B5C3C] hover:bg-[#08472E] text-white text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Proceed to Couture Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6C6560]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0B5C3C]" />
                <span>Sealed in breathable muslin & signature emerald carry bag</span>
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
