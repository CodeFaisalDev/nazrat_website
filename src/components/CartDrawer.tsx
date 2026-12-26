"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Gift,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useStore, type OrderRecord } from "@/context/StoreContext";
import BrandLogo from "@/components/BrandLogo";

type DrawerStep = "bag" | "checkout" | "confirmed";

export default function CartDrawer() {
  const {
    cart,
    isBagOpen,
    setIsBagOpen,
    firstPurchaseActive,
    setFirstPurchaseActive,
    promoCode,
    setPromoCode,
    updateQuantity,
    removeFromCart,
    clearCart,
    recordOrder,
    totalItems,
    subtotal,
    discountAmount,
    discountedTotal,
    formatPrice,
    getDressById,
  } = useStore();

  const [step, setStep] = useState<DrawerStep>("bag");
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  // Checkout concierge form fields
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<OrderRecord["paymentMethod"]>("bKash / Nagad");
  const [giftWrap, setGiftWrap] = useState(true);
  const [giftNote, setGiftNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const backdropRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const stepBodyRef = useRef<HTMLDivElement>(null);
  const itemRowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const qtyRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const giftNoteWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isBagOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsBagOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isBagOpen, setIsBagOpen]);

  useEffect(() => {
    if (!giftNoteWrapRef.current) return;
    if (giftWrap) {
      gsap.set(giftNoteWrapRef.current, { display: "block" });
      gsap.fromTo(
        giftNoteWrapRef.current,
        { height: 0, opacity: 0 },
        { height: "auto", opacity: 1, duration: 0.3, ease: "power3.out" }
      );
    } else {
      gsap.to(giftNoteWrapRef.current, {
        height: 0,
        opacity: 0,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          if (giftNoteWrapRef.current) gsap.set(giftNoteWrapRef.current, { display: "none" });
        },
      });
    }
  }, [giftWrap]);

  const handleAnimatedRemove = (dressId: number, size: "XS" | "S" | "M" | "L" | "XL", key: string) => {
    const el = itemRowRefs.current[key];
    if (!el) {
      removeFromCart(dressId, size);
      return;
    }
    gsap.to(el, {
      x: 34,
      opacity: 0,
      height: 0,
      paddingTop: 0,
      paddingBottom: 0,
      marginBottom: 0,
      duration: 0.32,
      ease: "power3.in",
      onComplete: () => removeFromCart(dressId, size),
    });
  };

  const handleDrawerQty = (
    dressId: number,
    size: "XS" | "S" | "M" | "L" | "XL",
    nextQty: number,
    key: string
  ) => {
    if (nextQty <= 0) {
      handleAnimatedRemove(dressId, size, key);
      return;
    }
    updateQuantity(dressId, size, nextQty);
    const qtyEl = qtyRefs.current[key];
    if (qtyEl) {
      gsap.fromTo(
        qtyEl,
        { scale: 1.3, y: -3 },
        { scale: 1, y: 0, duration: 0.24, ease: "back.out(2)" }
      );
    }
  };

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  useEffect(() => {
    if (!backdropRef.current || !drawerRef.current) return;

    if (isBagOpen) {
      setStep("bag");
      setFormError(null);
      gsap.set(backdropRef.current, { display: "block" });
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35 });
      gsap.fromTo(
        drawerRef.current,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.48, ease: "power3.out" }
      );
    } else {
      gsap.to(backdropRef.current, {
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
          if (backdropRef.current) gsap.set(backdropRef.current, { display: "none" });
        },
      });
      gsap.to(drawerRef.current, {
        xPercent: 100,
        duration: 0.38,
        ease: "power3.in",
      });
    }
  }, [isBagOpen]);

  // Animate internal step view transitions
  useEffect(() => {
    if (!isBagOpen || !stepBodyRef.current) return;
    gsap.fromTo(
      stepBodyRef.current,
      { x: 18, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.38, ease: "power3.out" }
    );
  }, [step, isBagOpen]);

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
      setPromoFeedback("FIRST50 applied: 50% First-Order Privilege unlocked.");
    } else if (clean === "ATELIER15") {
      setPromoCode("ATELIER15");
      setFirstPurchaseActive(false);
      setPromoFeedback("ATELIER15 applied: 15% Couture Privilege active.");
    } else {
      setPromoFeedback("Try code FIRST50 (50% off) or ATELIER15 (15% off).");
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !customerName.trim() ||
      !customerEmail.trim() ||
      !customerPhone.trim() ||
      !shippingAddress.trim() ||
      !city.trim() ||
      !postalCode.trim()
    ) {
      setFormError("Please complete all shipping & contact details before dispatching.");
      return;
    }
    setFormError(null);
    const created = recordOrder({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      shippingAddress: shippingAddress.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      paymentMethod,
      giftWrap,
      giftNote: giftNote.trim(),
      promoCode: firstPurchaseActive ? "FIRST50" : promoCode,
      items: cart,
      subtotal,
      discountAmount,
      total: discountedTotal,
    });
    setConfirmedOrder(created);
    clearCart();
    setStep("confirmed");
  };

  return (
    <div
      ref={backdropRef}
      style={{ display: "none" }}
      onClick={() => setIsBagOpen(false)}
      className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-xs"
      aria-hidden={!isBagOpen}
    >
      <aside
        ref={drawerRef}
        onClick={(e) => e.stopPropagation()}
        className="
          fixed top-0 right-0 bottom-0 w-full max-w-[470px]
          bg-[#FAF9F6] shadow-[-24px_0_60px_rgba(0,0,0,0.2)]
          flex flex-col border-l border-black/10
        "
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-black/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-9 w-auto" />
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#1A1817]">
                {step === "bag"
                  ? `Your Bag (${totalItems})`
                  : step === "checkout"
                    ? "Couture Dispatch Details"
                    : "Order Reserved"}
              </h2>
              <p className="text-[11px] text-[#6C6560]">Nazarat Couture Concierge</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsBagOpen(false)}
            aria-label="Close bag drawer"
            className="w-8 h-8 rounded-full border border-black/12 flex items-center justify-center hover:bg-black/5 hover:rotate-90 transition-all duration-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 panel-scroll">
          <div ref={stepBodyRef}>
            {step === "confirmed" && confirmedOrder ? (
              <div className="flex flex-col items-center text-center px-2 py-8">
                <div className="w-16 h-16 rounded-full bg-[#0B5C3C]/12 text-[#0B5C3C] flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#0B5C3C]">
                  Atelier Order Confirmed
                </span>
                <h3 className="font-editorial text-3xl font-semibold text-[#1A1817] mt-2">
                  Thank you, {confirmedOrder.customerName.split(" ")[0]}.
                </h3>
                <p className="text-xs text-[#6C6560] mt-2 max-w-xs leading-relaxed">
                  Reference <strong className="text-[#1A1817]">{confirmedOrder.orderRef}</strong> is reserved for dispatch to{" "}
                  <strong className="text-[#1A1817]">{confirmedOrder.city}</strong> in our signature emerald carry bag.
                </p>

                <div className="w-full mt-6 p-4 rounded-2xl bg-white border border-black/10 text-left space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#6C6560]">Order Code</span>
                    <span className="font-bold text-[#1A1817]">{confirmedOrder.orderRef}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6C6560]">Payment</span>
                    <span className="font-semibold text-[#1A1817]">
                      {confirmedOrder.paymentMethod}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6C6560]">Gift Packaging</span>
                    <span className="font-semibold text-[#0B5C3C]">
                      {confirmedOrder.giftWrap ? "Emerald Crest + Muslin" : "Standard Atelier"}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-black/8 text-sm font-bold text-[#1A1817]">
                    <span>Paid Total</span>
                    <span>{formatPrice(confirmedOrder.total)}</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-2.5 w-full">
                  <Link
                    href={`/concierge?order=${confirmedOrder.orderRef}`}
                    onClick={() => setIsBagOpen(false)}
                    className="flex-1 py-3 rounded-full bg-[#0B5C3C] text-white text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Track Dispatch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsBagOpen(false)}
                    className="flex-1 py-3 rounded-full bg-[#1A1817] text-white text-xs font-bold uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            ) : cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center px-4 py-12">
                <img
                  src="/assets/bag.webp"
                  alt="Empty Nazarat Bag"
                  className="w-36 h-36 object-contain mb-4 drop-shadow-[0_12px_20px_rgba(0,0,0,0.14)]"
                />
                <h3 className="font-editorial text-2xl font-semibold text-[#1A1817]">
                  Your signature bag is empty
                </h3>
                <p className="text-xs text-[#6C6560] mt-2 max-w-xs leading-relaxed">
                  Explore the scrolling runway or full catalog archive to select your couture suit.
                </p>
                <button
                  type="button"
                  onClick={() => setIsBagOpen(false)}
                  className="mt-6 px-7 py-2.5 rounded-full bg-[#0B5C3C] text-white text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
                >
                  Explore Collection
                </button>
              </div>
            ) : step === "checkout" ? (
              <form id="nazarat-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
                <button
                  type="button"
                  onClick={() => setStep("bag")}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6C6560] hover:text-[#1A1817] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Bag ({totalItems})</span>
                </button>

                {formError && (
                  <p className="p-3 rounded-xl bg-[#751524]/10 border border-[#751524]/25 text-xs text-[#751524] font-medium">
                    {formError}
                  </p>
                )}

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="co-name"
                      className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Meera Kapoor"
                      className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/14 text-xs text-[#1A1817] focus:outline-none focus:border-[#0B5C3C] transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="co-email"
                        className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1"
                      >
                        Email
                      </label>
                      <input
                        id="co-email"
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="meera@domain.com"
                        className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/14 text-xs text-[#1A1817] focus:outline-none focus:border-[#0B5C3C] transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="co-phone"
                        className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1"
                      >
                        Mobile / WhatsApp
                      </label>
                      <input
                        id="co-phone"
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+91 98200 00000"
                        className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/14 text-xs text-[#1A1817] focus:outline-none focus:border-[#0B5C3C] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="co-address"
                      className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1"
                    >
                      Delivery Address
                    </label>
                    <input
                      id="co-address"
                      type="text"
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Residence, Street & Landmark"
                      className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/14 text-xs text-[#1A1817] focus:outline-none focus:border-[#0B5C3C] transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="co-city"
                        className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1"
                      >
                        City
                      </label>
                      <input
                        id="co-city"
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Mumbai"
                        className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/14 text-xs text-[#1A1817] focus:outline-none focus:border-[#0B5C3C] transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="co-pin"
                        className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1"
                      >
                        PIN / Postal Code
                      </label>
                      <input
                        id="co-pin"
                        type="text"
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="400001"
                        className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/14 text-xs text-[#1A1817] focus:outline-none focus:border-[#0B5C3C] transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Method Pills */}
                <div className="pt-2 border-t border-black/8">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-2">
                    Payment Preference
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        "bKash / Nagad",
                        "Card / Couture Net",
                        "Cash on Atelier Delivery",
                      ] as const
                    ).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setPaymentMethod(mode)}
                        className={`px-2 py-2 rounded-xl text-[10px] font-semibold leading-tight border text-center transition-all cursor-pointer ${
                          paymentMethod === mode
                            ? "bg-[#1A1817] text-white border-[#1A1817] shadow-xs"
                            : "bg-white text-[#49433E] border-black/12 hover:border-black/30"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Emerald Gift Packaging & Animated Note */}
                <div className="p-3.5 rounded-2xl bg-[#ECEBE7]/70 border border-black/8">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#1A1817]">
                      <Gift className="w-4 h-4 text-[#0B5C3C]" />
                      <span>Complimentary Emerald Bag & Muslin Wrap</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={giftWrap}
                      onChange={(e) => setGiftWrap(e.target.checked)}
                      className="w-4 h-4 accent-[#0B5C3C] cursor-pointer"
                    />
                  </label>
                  <div ref={giftNoteWrapRef} style={{ display: "block", overflow: "hidden" }}>
                    <textarea
                      rows={2}
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="Optional handwritten calligraphy card note..."
                      className="mt-2.5 w-full px-3 py-2 rounded-xl bg-white border border-black/12 text-xs text-[#1A1817] placeholder:text-[#8A837C] focus:outline-none focus:border-[#0B5C3C]"
                    />
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                {/* First Purchase Privilege + Promo Input */}
                <div className="p-3.5 rounded-2xl bg-[#0B5C3C]/8 border border-[#0B5C3C]/20 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#0B5C3C] shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-[#0B5C3C]">
                          First Purchase 50% Privilege
                        </p>
                        <p className="text-[11px] text-[#49574F]">
                          Toggle or apply atelier privilege code below
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={firstPurchaseActive}
                      onChange={(e) => {
                        setFirstPurchaseActive(e.target.checked);
                        setPromoCode(e.target.checked ? "FIRST50" : "");
                      }}
                      aria-label="Toggle 50% first purchase discount"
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
                        placeholder="Promo code (FIRST50)"
                        className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-white border border-black/12 text-[11px] uppercase tracking-wider font-semibold text-[#1A1817] focus:outline-none focus:border-[#0B5C3C]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-3.5 h-8 rounded-lg bg-[#1A1817] text-white text-[10px] font-bold uppercase tracking-[0.14em] cursor-pointer"
                    >
                      Apply
                    </button>
                  </form>
                  {promoFeedback && (
                    <p className="text-[10px] font-medium text-[#0B5C3C]">{promoFeedback}</p>
                  )}
                </div>

                {cart.map((item, idx) => {
                  const dress = getDressById(item.dressId);
                  if (!dress) return null;
                  const rowKey = `${item.dressId}-${item.size}-${idx}`;
                  return (
                    <div
                      key={rowKey}
                      ref={(el) => {
                        itemRowRefs.current[rowKey] = el;
                      }}
                      className="overflow-hidden flex gap-4 p-3.5 rounded-2xl bg-white border border-black/8"
                    >
                      <div
                        className="w-20 h-24 rounded-xl overflow-hidden shrink-0"
                        style={{ backgroundColor: dress.heroBg }}
                      >
                        <img
                          src={dress.images.front}
                          alt={dress.fullName}
                          className="w-full h-full object-contain pt-1"
                        />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-editorial text-lg font-semibold text-[#1A1817] leading-tight">
                              {dress.fullName}
                            </h4>
                            <p className="text-[11px] text-[#6C6560]">
                              Size {item.size} · {dress.swatchName}
                            </p>
                            {item.customFit && (
                              <p className="text-[10px] text-[#0B5C3C] font-medium mt-0.5">
                                Custom Tailored Fit Included
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleAnimatedRemove(item.dressId, item.size, rowKey)}
                            aria-label={`Remove ${dress.fullName}`}
                            className="text-[#8A837C] hover:text-[#751524] hover:scale-110 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center border border-black/12 rounded-lg">
                            <button
                              type="button"
                              onClick={() =>
                                handleDrawerQty(item.dressId, item.size, item.quantity - 1, rowKey)
                              }
                              aria-label="Decrease item quantity"
                              className="w-7 h-7 flex items-center justify-center hover:bg-black/5 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span
                              ref={(el) => {
                                qtyRefs.current[rowKey] = el;
                              }}
                              className="w-6 text-center text-xs font-semibold inline-block"
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleDrawerQty(item.dressId, item.size, item.quantity + 1, rowKey)
                              }
                              aria-label="Increase item quantity"
                              className="w-7 h-7 flex items-center justify-center hover:bg-black/5 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-[#1A1817]">
                            {formatPrice(dress.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer Summary */}
        {cart.length > 0 && step !== "confirmed" && (
          <div className="px-6 py-4 border-t border-black/10 bg-white space-y-2.5">
            <div className="flex justify-between text-xs text-[#6C6560]">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-xs font-semibold text-[#0B5C3C]">
                <span>Privilege Discount</span>
                <span>−{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-[#1A1817] pt-2 border-t border-black/8">
              <span>Estimated Total</span>
              <span>{formatPrice(discountedTotal)}</span>
            </div>

            {step === "bag" ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setStep("checkout")}
                  className="
                    w-full py-3.5 rounded-xl bg-[#0B5C3C] hover:bg-[#08472E] text-white
                    text-xs font-bold uppercase tracking-[0.2em] shadow-md transition-all active:scale-[0.99] cursor-pointer
                    inline-flex items-center justify-center gap-2
                  "
                >
                  <span>Proceed to Couture Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/cart"
                    onClick={() => setIsBagOpen(false)}
                    className="py-2.5 rounded-xl bg-[#ECEBE7]/80 hover:bg-[#ECEBE7] text-[#1A1817] text-[10px] font-bold uppercase tracking-[0.16em] text-center transition-colors"
                  >
                    Full Bag Page
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setIsBagOpen(false)}
                    className="py-2.5 rounded-xl bg-[#1A1817] hover:bg-black text-white text-[10px] font-bold uppercase tracking-[0.16em] text-center transition-colors"
                  >
                    Full Checkout Page
                  </Link>
                </div>
              </div>
            ) : (
              <button
                type="submit"
                form="nazarat-checkout-form"
                className="
                  w-full py-3.5 rounded-xl bg-[#0B5C3C] hover:bg-[#08472E] text-white
                  text-xs font-bold uppercase tracking-[0.2em] shadow-md transition-all active:scale-[0.99] cursor-pointer
                  inline-flex items-center justify-center gap-2
                "
              >
                <Check className="w-4 h-4" />
                <span>Confirm & Dispatch Order</span>
              </button>
            )}

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6C6560]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0B5C3C]" />
              <span>Complimentary Express Shipping · 14-Day Easy Returns</span>
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
