"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import gsap from "gsap";
import {
  CheckCircle2,
  ChevronDown,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import BrandLogo from "@/components/BrandLogo";

const FAQS = [
  {
    topic: "Ordering",
    q: "How does the 50% First-Purchase Atelier Privilege work?",
    a: "Code FIRST50 is enabled automatically in your signature shopping bag on any first Nazarat order, halving the checkout subtotal in real time before dispatch.",
  },
  {
    topic: "Sizing",
    q: "Can I enter custom bust, waist, or kurta length measurements?",
    a: "Yes. On any suit page under /dresses/[slug] or inside our Bespoke Concierge section, tick Custom Atelier Tailoring to attach your exact inches directly to our cutting table.",
  },
  {
    topic: "Shipping",
    q: "How fast is domestic and international express delivery?",
    a: "Ready stock dispatches within 24 hours inside breathable muslin and the Nazarat emerald carry bag. Domestic courier arrives in 2–4 business days; international destinations arrive in 5–7 business days.",
  },
  {
    topic: "Returns",
    q: "What is your exchange & return policy?",
    a: "Standard-size suits may be exchanged or returned free within 14 days of delivery when unworn with original atelier tags and muslin pouch intact.",
  },
  {
    topic: "Care",
    q: "How should I preserve hand-twisted zari and mirror work?",
    a: "Specialist hydrocarbon dry clean only. Air the garment briefly in indirect shade after celebrations, never fold directly across mirror rows, and store in the included cotton muslin bag.",
  },
] as const;

const TRACK_STAGES = [
  { label: "Order Reserved", icon: Sparkles },
  { label: "Quality Inspection", icon: Package },
  { label: "Muslin Sealed", icon: ShieldCheck },
  { label: "Express Dispatch", icon: Truck },
] as const;

function ConciergeContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("order") ?? "NZR-481920";
  const { getOrderByCode, orders, getDressById, formatPrice } = useStore();

  const [orderInput, setOrderInput] = useState(initialQuery);
  const [trackedCode, setTrackedCode] = useState(initialQuery);
  const [faqTopic, setFaqTopic] = useState<string>("All");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const [inquiryName, setInquiryName] = useState("");
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [inquirySubject, setInquirySubject] = useState("Order or Dispatch Help");
  const [inquiryMsg, setInquiryMsg] = useState("");
  const [inquirySentRef, setInquirySentRef] = useState<string | null>(null);

  const trackerCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = searchParams.get("order");
    if (q) {
      setOrderInput(q);
      setTrackedCode(q);
    }
  }, [searchParams]);

  const foundOrder = getOrderByCode(trackedCode);

  useEffect(() => {
    if (!trackerCardRef.current) return;
    gsap.fromTo(
      trackerCardRef.current,
      { y: 12, opacity: 0.35 },
      { y: 0, opacity: 1, duration: 0.42, ease: "power3.out" }
    );
  }, [trackedCode]);

  const filteredFaqs = useMemo(() => {
    if (faqTopic === "All") return FAQS;
    return FAQS.filter((f) => f.topic === faqTopic);
  }, [faqTopic]);

  const activeStageIdx = foundOrder
    ? foundOrder.status === "Dispatched"
      ? 3
      : foundOrder.status === "Quality Inspection"
        ? 1
        : 0
    : -1;

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackedCode(orderInput);
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryEmail.trim() || !inquiryMsg.trim()) return;
    setInquirySentRef(`CON-${Math.floor(1000 + Math.random() * 9000)}`);
    setInquiryMsg("");
  };

  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-12 py-12 space-y-20">
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-[#0B5C3C]">
          <BrandLogo className="h-6 w-auto" />
          <span>Client Concierge & Dispatch</span>
        </span>
        <h1 className="font-editorial text-4xl md:text-6xl font-medium text-[#1A1817] leading-[1.04]">
          Track your piece, verify privilege codes, or write directly to our atelier desk.
        </h1>
      </div>

      {/* Interactive Order Tracker */}
      <section className="p-6 md:p-10 rounded-3xl bg-[#FAF9F6] border border-black/8 shadow-[0_14px_42px_rgba(0,0,0,0.04)] space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/8 pb-5">
          <div>
            <h2 className="font-editorial text-3xl font-semibold text-[#1A1817]">
              Atelier Order Tracker
            </h2>
            <p className="text-xs text-[#6C6560] mt-0.5">
              Enter your confirmation reference (e.g.{" "}
              <button
                type="button"
                onClick={() => {
                  const sample = orders[0]?.orderRef ?? "NZR-481920";
                  setOrderInput(sample);
                  setTrackedCode(sample);
                }}
                className="font-bold underline text-[#0B5C3C] cursor-pointer"
              >
                {orders[0]?.orderRef ?? "NZR-481920"}
              </button>
              ) to view real-time status.
            </p>
          </div>

          <form onSubmit={handleTrackSubmit} className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="w-3.5 h-3.5 text-[#6C6560] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderInput}
                onChange={(e) => setOrderInput(e.target.value)}
                aria-label="Order reference number"
                placeholder="NZR-481920"
                className="w-full h-11 pl-9 pr-3.5 rounded-full bg-white border border-black/14 text-xs uppercase font-semibold tracking-wider text-[#1A1817] focus:outline-none focus:border-[#0B5C3C]"
              />
            </div>
            <button
              type="submit"
              className="px-6 h-11 rounded-full bg-[#1A1817] text-white text-xs font-bold uppercase tracking-[0.16em] cursor-pointer hover:brightness-110 transition-all"
            >
              Track
            </button>
          </form>
        </div>

        <div ref={trackerCardRef}>
          {foundOrder ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {TRACK_STAGES.map((stage, i) => {
                  const Icon = stage.icon;
                  const done = i <= activeStageIdx;
                  return (
                    <div
                      key={stage.label}
                      className={`p-4 rounded-2xl border transition-all ${
                        done
                          ? "bg-[#0B5C3C]/8 border-[#0B5C3C]/25 text-[#0B5C3C]"
                          : "bg-white border-black/8 text-[#8A837C]"
                      }`}
                    >
                      <Icon className="w-4 h-4 mb-2" />
                      <p className="text-xs font-bold uppercase tracking-[0.12em]">
                        {stage.label}
                      </p>
                      <p className="text-[11px] mt-0.5 opacity-80">
                        {done ? "Completed / Active" : "Upcoming step"}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 rounded-2xl bg-white border border-black/8 text-xs">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560]">
                    Client & Destination
                  </p>
                  <p className="font-semibold text-[#1A1817] mt-1">{foundOrder.customerName}</p>
                  <p className="text-[#554F4B]">
                    {foundOrder.shippingAddress}, {foundOrder.city} {foundOrder.postalCode}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560]">
                    Reserved Garments
                  </p>
                  <ul className="mt-1 space-y-1">
                    {foundOrder.items.map((item, idx) => {
                      const d = getDressById(item.dressId);
                      return (
                        <li key={idx} className="font-medium text-[#1A1817]">
                          {item.quantity} × {d?.fullName ?? `Suit #${item.dressId}`} (Size {item.size})
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560]">
                    Summary
                  </p>
                  <p className="font-bold text-sm text-[#1A1817] mt-1">
                    {formatPrice(foundOrder.total)} · {foundOrder.paymentMethod}
                  </p>
                  {foundOrder.giftNote && (
                    <p className="text-[11px] italic text-[#0B5C3C] mt-1">
                      Note: &ldquo;{foundOrder.giftNote}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-white border border-black/8 text-center">
              <p className="font-editorial text-2xl text-[#1A1817]">
                No dispatch record matching &ldquo;{trackedCode}&rdquo;
              </p>
              <p className="text-xs text-[#6C6560] mt-1">
                Place an order in your bag or test sample code{" "}
                <strong className="text-[#1A1817]">NZR-481920</strong> above.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Filterable FAQ + Direct Atelier Concierge Contact Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-editorial text-3xl font-semibold text-[#1A1817]">
              Frequently Asked Questions
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {["All", "Ordering", "Sizing", "Shipping", "Returns", "Care"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setFaqTopic(t);
                    setOpenFaqIdx(0);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                    faqTopic === t
                      ? "bg-[#1A1817] text-white"
                      : "bg-white/75 text-[#49433E] hover:bg-white border border-black/8"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-[#FAF9F6] border border-black/8 divide-y divide-black/10 px-6">
            {filteredFaqs.map((faq, idx) => {
              const open = openFaqIdx === idx;
              return (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(open ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-editorial text-xl font-semibold text-[#1A1817]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#6C6560] shrink-0 transition-transform duration-300 ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pt-2.5 text-xs md:text-sm text-[#554F4B] leading-relaxed">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Concierge Form */}
        <div className="lg:col-span-6">
          {inquirySentRef ? (
            <div className="p-9 rounded-3xl bg-[#FAF9F6] border border-[#0B5C3C]/25 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#0B5C3C] mx-auto" />
              <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#0B5C3C]">
                Ticket {inquirySentRef}
              </span>
              <h3 className="font-editorial text-3xl font-semibold text-[#1A1817]">
                Note Received by Our Atelier Desk
              </h3>
              <p className="text-xs text-[#554F4B] max-w-sm mx-auto">
                Thank you, {inquiryName}. Expect a detailed response from a Nazarat stylist shortly.
              </p>
              <button
                type="button"
                onClick={() => setInquirySentRef(null)}
                className="mt-2 px-6 py-2.5 rounded-full bg-[#1A1817] text-white text-xs font-bold uppercase tracking-[0.16em] cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleInquirySubmit}
              className="p-6 md:p-8 rounded-3xl bg-[#FAF9F6] border border-black/8 shadow-xs space-y-4"
            >
              <h2 className="font-editorial text-3xl font-semibold text-[#1A1817]">
                Write to Our Client Concierge
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="con-name"
                    className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1"
                  >
                    Name
                  </label>
                  <input
                    id="con-name"
                    type="text"
                    required
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="Your name"
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/12 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="con-email"
                    className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="con-email"
                    type="email"
                    required
                    value={inquiryEmail}
                    onChange={(e) => setInquiryEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/12 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="con-topic"
                  className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1"
                >
                  Topic
                </label>
                <select
                  id="con-topic"
                  value={inquirySubject}
                  onChange={(e) => setInquirySubject(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/12 text-xs font-medium cursor-pointer focus:outline-none focus:border-[#0B5C3C]"
                >
                  <option>Order or Dispatch Help</option>
                  <option>Bridal Trousseau Styling</option>
                  <option>International Customs & Express</option>
                  <option>Exchange or Fitting Alteration</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="con-msg"
                  className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560] mb-1"
                >
                  Message
                </label>
                <textarea
                  id="con-msg"
                  rows={4}
                  required
                  value={inquiryMsg}
                  onChange={(e) => setInquiryMsg(e.target.value)}
                  placeholder="Share your order reference, silhouette question, or styling timeline..."
                  className="w-full p-3.5 rounded-xl bg-white border border-black/12 text-xs focus:outline-none focus:border-[#0B5C3C]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#0B5C3C] hover:bg-[#08472E] text-white text-xs font-bold uppercase tracking-[0.18em] cursor-pointer transition-colors"
              >
                Dispatch Message
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

export default function ConciergePage() {
  return (
    <main className="w-full min-h-screen pt-20 md:pt-24 pb-20 bg-[#ECEBE7]">
      <Suspense fallback={<div className="p-16 text-center text-xs text-[#6C6560]">Loading Atelier Concierge...</div>}>
        <ConciergeContent />
      </Suspense>
    </main>
  );
}
