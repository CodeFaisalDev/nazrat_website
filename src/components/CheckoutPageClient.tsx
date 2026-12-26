"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Gift,
  Lock,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { useStore, type OrderRecord } from "@/context/StoreContext";
import BrandLogo from "@/components/BrandLogo";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

export default function CheckoutPageClient() {
  const {
    cart,
    memberProfile,
    firstPurchaseActive,
    promoCode,
    clearCart,
    recordOrder,
    subtotal,
    discountAmount,
    discountedTotal,
    formatPrice,
    getDressById,
  } = useStore();

  const [customerName, setCustomerName] = useState(memberProfile.name || "");
  const [customerEmail, setCustomerEmail] = useState(memberProfile.email || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState(memberProfile.city || "");
  const [postalCode, setPostalCode] = useState("");
  const [shippingTier, setShippingTier] = useState<"express" | "salon">("express");
  const [paymentMethod, setPaymentMethod] =
    useState<OrderRecord["paymentMethod"]>("bKash / Nagad");
  const [giftWrap, setGiftWrap] = useState(true);
  const [giftNote, setGiftNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const pageRef = useRef<HTMLElement>(null);
  const noteBoxRef = useRef<HTMLDivElement>(null);
  const confirmCardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!noteBoxRef.current) return;
      if (giftWrap) {
        gsap.set(noteBoxRef.current, { display: "block" });
        gsap.fromTo(
          noteBoxRef.current,
          { height: 0, opacity: 0 },
          { height: "auto", opacity: 1, duration: 0.34, ease: "power3.out" }
        );
      } else {
        gsap.to(noteBoxRef.current, {
          height: 0,
          opacity: 0,
          duration: 0.24,
          ease: "power2.in",
          onComplete: () => {
            if (noteBoxRef.current) gsap.set(noteBoxRef.current, { display: "none" });
          },
        });
      }
    },
    { scope: pageRef, dependencies: [giftWrap] }
  );

  useGSAP(
    () => {
      if (!confirmedOrder || !confirmCardRef.current) return;
      gsap.fromTo(
        confirmCardRef.current,
        { scale: 0.95, y: 18, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.56, ease: "back.out(1.35)" }
      );
    },
    { scope: pageRef, dependencies: [confirmedOrder] }
  );

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (
      !customerName.trim() ||
      !customerEmail.trim() ||
      !customerPhone.trim() ||
      !shippingAddress.trim() ||
      !city.trim() ||
      !postalCode.trim()
    ) {
      setFormError("Please complete all shipping & contact fields to reserve your ensemble.");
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
  };

  return (
    <main ref={pageRef} className="w-full pt-28 md:pt-32 pb-20 px-5 md:px-12 bg-[#ECEBE7] min-h-screen">
      <div className="max-w-[1440px] mx-auto space-y-8">
        {/* Top Progress Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-black/10">
          <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em]">
            <Link href="/cart" className="text-[#6C6560] hover:text-[#1A1817]">
              01 · Bag
            </Link>
            <span className="text-[#8A837C]">/</span>
            <span className="text-[#0B5C3C]">02 · Dispatch & Payment</span>
            <span className="text-[#8A837C]">/</span>
            <span className={confirmedOrder ? "text-[#0B5C3C]" : "text-[#8A837C]"}>
              03 · Confirmed
            </span>
          </div>

          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1817] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Bag</span>
          </Link>
        </div>

        {confirmedOrder ? (
          <div
            ref={confirmCardRef}
            className="max-w-2xl mx-auto p-8 md:p-12 rounded-3xl bg-[#FAF9F6] border border-[#0B5C3C]/25 shadow-[0_24px_60px_rgba(0,0,0,0.07)] text-center space-y-5"
          >
            <div className="w-16 h-16 rounded-full bg-[#0B5C3C]/12 text-[#0B5C3C] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <span className="inline-block text-[10px] font-bold uppercase tracking-[0.24em] text-[#0B5C3C]">
              Atelier Dispatch Reserved
            </span>
            <h1 className="font-editorial text-4xl font-semibold text-[#1A1817]">
              Thank you, {confirmedOrder.customerName.split(" ")[0]}.
            </h1>
            <p className="text-xs md:text-sm text-[#554F4B] max-w-md mx-auto leading-relaxed">
              Your ensemble is assigned reference{" "}
              <strong className="text-[#1A1817]">{confirmedOrder.orderRef}</strong> for dispatch to{" "}
              <strong className="text-[#1A1817]">{confirmedOrder.city}</strong> inside our signature emerald crest bag.
            </p>

            <div className="p-5 rounded-2xl bg-white border border-black/8 text-left space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6C6560]">Order Reference</span>
                <span className="font-bold text-[#1A1817]">{confirmedOrder.orderRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6C6560]">Payment Mode</span>
                <span className="font-semibold text-[#1A1817]">
                  {confirmedOrder.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6C6560]">Packaging</span>
                <span className="font-semibold text-[#0B5C3C]">
                  {confirmedOrder.giftWrap ? "Emerald Crest + Muslin Seal" : "Standard Box"}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-black/8 text-base font-bold text-[#1A1817]">
                <span>Total Reserved</span>
                <span>{formatPrice(confirmedOrder.total)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href={`/concierge?order=${confirmedOrder.orderRef}`}
                className="flex-1 py-3.5 rounded-full bg-[#0B5C3C] text-white text-xs font-bold uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2"
              >
                <span>Track Dispatch</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/collection"
                className="flex-1 py-3.5 rounded-full bg-[#1A1817] text-white text-xs font-bold uppercase tracking-[0.18em] inline-flex items-center justify-center"
              >
                Explore Archive
              </Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="p-14 rounded-3xl bg-[#FAF9F6] border border-black/8 text-center space-y-4">
            <h1 className="font-editorial text-3xl text-[#1A1817]">
              No items ready for checkout
            </h1>
            <p className="text-xs text-[#6C6560]">
              Add a garment from the archive before completing dispatch.
            </p>
            <Link
              href="/collection"
              className="inline-block px-7 py-3 rounded-full bg-[#0B5C3C] text-white text-xs font-bold uppercase tracking-[0.18em]"
            >
              Shop Archive
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleConfirm}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left Delivery & Payment Details */}
            <div className="lg:col-span-7 space-y-6 rounded-3xl bg-[#FAF9F6] border border-black/8 p-6 md:p-9 shadow-[0_12px_36px_rgba(0,0,0,0.04)]">
              <div className="flex items-center justify-between border-b border-black/8 pb-4">
                <div className="flex items-center gap-3">
                  <BrandLogo className="h-10 w-auto" />
                  <div>
                    <h1 className="font-editorial text-3xl md:text-4xl font-semibold text-[#1A1817]">
                      Couture Dispatch Details
                    </h1>
                    <p className="text-xs text-[#6C6560] mt-0.5">
                      Insured courier with cotton muslin dust-wrap and emerald carry bag.
                    </p>
                  </div>
                </div>
                <Lock className="w-4 h-4 text-[#0B5C3C]" />
              </div>

              {formError && (
                <div className="p-3.5 rounded-xl bg-[#751524]/10 border border-[#751524]/25 text-xs font-medium text-[#751524]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="page-co-name"
                    className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1.5"
                  >
                    Full Client Name
                  </label>
                  <input
                    id="page-co-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Meera Kapoor"
                    className="w-full h-11 px-4 rounded-xl bg-white border border-black/14 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="page-co-email"
                    className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="page-co-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="meera@domain.com"
                    className="w-full h-11 px-4 rounded-xl bg-white border border-black/14 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="page-co-phone"
                    className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1.5"
                  >
                    Mobile / WhatsApp
                  </label>
                  <input
                    id="page-co-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98200 00000"
                    className="w-full h-11 px-4 rounded-xl bg-white border border-black/14 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="page-co-address"
                    className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1.5"
                  >
                    Street Address & Landmark
                  </label>
                  <input
                    id="page-co-address"
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="22 Altamount Road"
                    className="w-full h-11 px-4 rounded-xl bg-white border border-black/14 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="page-co-city"
                    className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1.5"
                  >
                    City
                  </label>
                  <input
                    id="page-co-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai"
                    className="w-full h-11 px-4 rounded-xl bg-white border border-black/14 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="page-co-pin"
                    className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1.5"
                  >
                    PIN / Postal Code
                  </label>
                  <input
                    id="page-co-pin"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="400026"
                    className="w-full h-11 px-4 rounded-xl bg-white border border-black/14 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                </div>
              </div>

              {/* Express Dispatch Method */}
              <div className="space-y-2.5 pt-2 border-t border-black/8">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560]">
                  Delivery Tier
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: "express" as const,
                      title: "Insured Worldwide Express",
                      eta: "2–4 business days · Complimentary",
                    },
                    {
                      id: "salon" as const,
                      title: "White-Glove Salon Courier",
                      eta: "Scheduled slot (Mumbai / Delhi) · Free",
                    },
                  ].map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setShippingTier(tier.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                        shippingTier === tier.id
                          ? "bg-white border-[#0B5C3C] ring-1 ring-[#0B5C3C]"
                          : "bg-white/60 border-black/10 hover:bg-white"
                      }`}
                    >
                      <Truck className="w-4 h-4 text-[#0B5C3C] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-[#1A1817]">{tier.title}</p>
                        <p className="text-[11px] text-[#6C6560]">{tier.eta}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment Preference */}
              <div className="space-y-2.5 pt-2 border-t border-black/8">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560]">
                  Payment Preference
                </p>
                <div className="grid grid-cols-3 gap-2.5">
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
                      className={`px-3 py-3 rounded-xl text-[11px] font-semibold border text-center transition-all cursor-pointer ${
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

              {/* Animated Calligraphy Gift Box */}
              <div className="p-4 rounded-2xl bg-[#ECEBE7]/75 border border-black/8">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="flex items-center gap-2 text-xs font-semibold text-[#1A1817]">
                    <Gift className="w-4 h-4 text-[#0B5C3C]" />
                    <span>Complimentary Emerald Crest Bag & Handwritten Note</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="w-4 h-4 accent-[#0B5C3C] cursor-pointer"
                  />
                </label>

                <div ref={noteBoxRef} style={{ display: "block", overflow: "hidden" }}>
                  <textarea
                    rows={2}
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="Optional handwritten calligraphy card message..."
                    className="mt-3 w-full px-3.5 py-2.5 rounded-xl bg-white border border-black/12 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                </div>
              </div>
            </div>

            {/* Right Sticky Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28 rounded-3xl bg-[#FAF9F6] border border-black/10 p-6 md:p-7 shadow-[0_16px_44px_rgba(0,0,0,0.05)] space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-black/8">
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#1A1817]">
                  Reserved Silhouettes
                </h2>
                <Link
                  href="/cart"
                  className="text-[11px] font-bold text-[#0B5C3C] underline underline-offset-4"
                >
                  Edit on Cart Page
                </Link>
              </div>

              <div className="space-y-3 max-h-[290px] overflow-y-auto panel-scroll pr-1">
                {cart.map((item, idx) => {
                  const d = getDressById(item.dressId);
                  if (!d) return null;
                  return (
                    <div
                      key={`${item.dressId}-${item.size}-${idx}`}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-black/8"
                    >
                      <div
                        className="w-12 h-16 rounded-xl overflow-hidden shrink-0"
                        style={{ backgroundColor: d.heroBg }}
                      >
                        <img
                          src={d.images.front}
                          alt={d.fullName}
                          className="w-full h-full object-contain pt-1"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-editorial text-base font-semibold text-[#1A1817] truncate">
                          {d.fullName}
                        </p>
                        <p className="text-[11px] text-[#6C6560]">
                          Qty {item.quantity} · Size {item.size}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#1A1817]">
                        {formatPrice(d.price * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2.5 text-xs pt-2 border-t border-black/8">
                <div className="flex justify-between text-[#6C6560]">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between font-semibold text-[#0B5C3C]">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Privilege ({firstPurchaseActive ? "FIRST50" : promoCode})</span>
                    </span>
                    <span>−{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#6C6560]">
                  <span>Courier Dispatch</span>
                  <span className="font-semibold text-[#0B5C3C]">Complimentary</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-[#1A1817] pt-3 border-t border-black/10">
                  <span>Total Payable</span>
                  <span>{formatPrice(discountedTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-[#0B5C3C] hover:bg-[#08472E] text-white text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99] cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Confirm & Dispatch Order</span>
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6C6560]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0B5C3C]" />
                <span>Protected Checkout · Free 30-Day Atelier Exchanges</span>
              </p>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}
