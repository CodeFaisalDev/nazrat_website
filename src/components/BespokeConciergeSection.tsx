"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Ruler,
  Sparkles,
  Star,
} from "lucide-react";
import { DRESSES } from "@/data/dresses";
import { useStore } from "@/context/StoreContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

const CLIENT_REVIEWS = [
  {
    name: "Zara & Mehr Malhotra",
    city: "South Delhi",
    dress: DRESSES[1],
    quote:
      "The shisha mirror net dupatta moves like mist, and the bespoke kurta length fits right out of the emerald carry bag without a single pin adjustment.",
  },
  {
    name: "Rhea Chatterjee",
    city: "Bandra, Mumbai",
    dress: DRESSES[0],
    quote:
      "Rich raw mulberry silk with zero stiffness. Wore Rooh Maroon from 5 PM pheras straight through midnight dancing—light, breathable, and photographically luminous.",
  },
  {
    name: "Sanaa Siddiqui",
    city: "Knightsbridge, London",
    dress: DRESSES[2],
    quote:
      "True handloom Lucknowi chikankari in pure cotton-voile is rare online. The inner muslin wrap and custom sleeve tailoring made it feel like a Savile Row trunk piece.",
  },
  {
    name: "Kavya Nair",
    city: "Indiranagar, Bengaluru",
    dress: DRESSES[3],
    quote:
      "The jewel-green bandhani dots against antique gold yoke embroidery drew compliments all through our courtyard Mehendi.",
  },
];

export default function BespokeConciergeSection() {
  const { formatPrice } = useStore();
  const [reviewIdx, setReviewIdx] = useState(0);
  const [fullName, setFullName] = useState("");
  const [contact, setContact] = useState("");
  const [selectedDressId, setSelectedDressId] = useState<number>(DRESSES[0].id);
  const [dressMenuOpen, setDressMenuOpen] = useState(false);
  const [eventDate, setEventDate] = useState("");
  const [bust, setBust] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [notes, setNotes] = useState("");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const reviewCardRef = useRef<HTMLDivElement>(null);
  const confirmCardRef = useRef<HTMLDivElement>(null);
  const dropdownWrapRef = useRef<HTMLDivElement>(null);
  const dropdownMenuRef = useRef<HTMLDivElement>(null);

  const activeReview = CLIENT_REVIEWS[reviewIdx];
  const selectedDress =
    DRESSES.find((d) => d.id === selectedDressId) ?? DRESSES[0];

  useGSAP(
    () => {
      if (!reviewCardRef.current) return;
      gsap.fromTo(
        reviewCardRef.current,
        { y: 10, opacity: 0.2 },
        { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" }
      );
    },
    { scope: sectionRef, dependencies: [reviewIdx] }
  );

  useGSAP(
    () => {
      if (!submittedRef || !confirmCardRef.current) return;
      gsap.fromTo(
        confirmCardRef.current,
        { scale: 0.94, opacity: 0, y: 14 },
        { scale: 1, opacity: 1, y: 0, duration: 0.48, ease: "back.out(1.4)" }
      );
    },
    { scope: sectionRef, dependencies: [submittedRef] }
  );

  // GSAP Animated Custom Silhouette Dropdown
  useEffect(() => {
    if (!dropdownMenuRef.current) return;
    if (dressMenuOpen) {
      gsap.set(dropdownMenuRef.current, { display: "block" });
      gsap.fromTo(
        dropdownMenuRef.current,
        { y: -8, opacity: 0, scaleY: 0.92, transformOrigin: "top center" },
        { y: 0, opacity: 1, scaleY: 1, duration: 0.26, ease: "power3.out" }
      );
    } else {
      gsap.to(dropdownMenuRef.current, {
        y: -6,
        opacity: 0,
        scaleY: 0.92,
        duration: 0.18,
        ease: "power2.in",
        onComplete: () => {
          if (dropdownMenuRef.current) gsap.set(dropdownMenuRef.current, { display: "none" });
        },
      });
    }
  }, [dressMenuOpen]);

  useEffect(() => {
    if (!dressMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!dropdownWrapRef.current?.contains(e.target as Node)) {
        setDressMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [dressMenuOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !contact.trim()) return;
    setSubmittedRef(`BES-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <section
      ref={sectionRef}
      id="bespoke"
      className="relative w-full lg:h-dvh lg:overflow-hidden bg-[#ECEBE7] border-t border-black/8 py-12 md:py-14 lg:py-0 lg:pt-[88px] lg:pb-6 px-4 sm:px-5 md:px-12 flex items-center"
    >
      <div className="max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left: Collector Reviews & Atelier SLA */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.26em] text-[#751524]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Private Styling & Bespoke Fit</span>
            </div>
            <h2 className="font-editorial text-3xl md:text-5xl font-medium leading-[1.06] text-[#1A1817]">
              Tailored to your proportions, delivered in our emerald crest case.
            </h2>
            <p className="text-xs md:text-sm text-[#554F4B] leading-relaxed">
              Reserve custom sleeve lengths, blouse modifications, or a virtual fabric walkthrough with our lead master cutter.
            </p>
          </div>

          <div className="p-5 rounded-3xl bg-[#FAF9F6] border border-black/8 shadow-[0_12px_36px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-[#C7932B]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
                <span className="ml-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#6C6560]">
                  Verified Collector Note
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous client note"
                  onClick={() =>
                    setReviewIdx(
                      (i) => (i - 1 + CLIENT_REVIEWS.length) % CLIENT_REVIEWS.length
                    )
                  }
                  className="w-7 h-7 rounded-full border border-black/12 bg-white hover:bg-black/5 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next client note"
                  onClick={() =>
                    setReviewIdx((i) => (i + 1) % CLIENT_REVIEWS.length)
                  }
                  className="w-7 h-7 rounded-full border border-black/12 bg-white hover:bg-black/5 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div ref={reviewCardRef} className="space-y-3">
              <p className="font-editorial text-lg md:text-xl leading-[1.32] text-[#1A1817]">
                &ldquo;{activeReview.quote}&rdquo;
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-black/8">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1A1817]">
                    {activeReview.name}
                  </p>
                  <p className="text-[11px] text-[#6C6560]">{activeReview.city}</p>
                </div>
                <Link
                  href={`/dresses/${activeReview.dress.slug}`}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] text-white"
                  style={{ backgroundColor: activeReview.dress.accentColor }}
                >
                  <span>{activeReview.dress.shortLine1}</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              ["72 hrs", "Handloom finishing"],
              ["14 Days", "Free fit revisions"],
              ["Global", "Insured dispatch"],
            ].map(([metric, label]) => (
              <div
                key={metric}
                className="p-3 rounded-2xl bg-white/80 border border-black/8 text-center"
              >
                <p className="font-editorial text-xl font-semibold text-[#1A1817]">{metric}</p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#6C6560] mt-0.5">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Bespoke Measurements Form */}
        <div className="lg:col-span-7">
          {submittedRef ? (
            <div
              ref={confirmCardRef}
              className="p-8 md:p-10 rounded-3xl bg-[#FAF9F6] border border-[#0B5C3C]/25 shadow-[0_18px_48px_rgba(0,0,0,0.06)] text-center space-y-4"
            >
              <div className="w-14 h-14 rounded-full bg-[#0B5C3C]/12 text-[#0B5C3C] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.24em] text-[#0B5C3C]">
                Consultation Dossier {submittedRef}
              </span>
              <h3 className="font-editorial text-3xl font-semibold text-[#1A1817]">
                Our Master Cutter Will Connect Within 4 Hours.
              </h3>
              <p className="text-xs md:text-sm text-[#554F4B] max-w-md mx-auto leading-relaxed">
                Thank you, {fullName}. Your custom measurements and silhouette notes have been assigned to our styling desk.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRef(null);
                  setFullName("");
                  setContact("");
                  setNotes("");
                }}
                className="mt-2 px-7 py-2.5 rounded-full bg-[#1A1817] text-white text-xs font-bold uppercase tracking-[0.18em] cursor-pointer"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-4 sm:p-5 xl:p-7 rounded-3xl bg-[#FAF9F6] border border-black/10 shadow-[0_18px_48px_rgba(0,0,0,0.05)] space-y-3"
            >
              <div className="flex items-center justify-between border-b border-black/8 pb-3">
                <div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#1A1817]">
                    Request Custom Fit or Styling Note
                  </h3>
                  <p className="text-xs text-[#6C6560]">
                    Complimentary bespoke tailoring notes for every online purchase.
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B5C3C]/10 text-[#0B5C3C] text-[10px] font-bold uppercase tracking-[0.14em]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0B5C3C]" />
                  Atelier Online
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="bespoke-name"
                    className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#6C6560] mb-1"
                  >
                    Client Full Name
                  </label>
                  <input
                    id="bespoke-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ananya Sengupta"
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/12 text-xs text-[#1A1817] focus:outline-none focus:border-[#0B5C3C] transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bespoke-contact"
                    className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#6C6560] mb-1"
                  >
                    Email or WhatsApp Number
                  </label>
                  <input
                    id="bespoke-contact"
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="ananya@domain.com / +91 ..."
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/12 text-xs text-[#1A1817] focus:outline-none focus:border-[#0B5C3C] transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* GSAP Animated Silhouette Dropdown */}
                <div ref={dropdownWrapRef} className="relative">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#6C6560] mb-1">
                    Silhouette of Interest
                  </span>
                  <button
                    type="button"
                    id="bespoke-silhouette"
                    onClick={() => setDressMenuOpen((v) => !v)}
                    aria-expanded={dressMenuOpen}
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-black/12 hover:border-black/30 text-xs font-medium text-[#1A1817] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <span className="truncate">
                      {selectedDress.fullName} — {formatPrice(selectedDress.price)}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#6C6560] transition-transform duration-300 shrink-0 ${
                        dressMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    ref={dropdownMenuRef}
                    style={{ display: "none" }}
                    className="absolute inset-x-0 mt-1.5 z-40 rounded-2xl bg-white border border-black/12 shadow-[0_18px_40px_rgba(0,0,0,0.14)] p-1.5 max-h-56 overflow-y-auto panel-scroll space-y-0.5"
                  >
                    {DRESSES.map((d) => {
                      const active = d.id === selectedDressId;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setSelectedDressId(d.id);
                            setDressMenuOpen(false);
                          }}
                          className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                            active
                              ? "bg-[#1A1817] text-white font-semibold"
                              : "text-[#1A1817] hover:bg-black/5"
                          }`}
                        >
                          <span className="truncate">{d.fullName}</span>
                          <span className="text-[11px] opacity-80 inline-flex items-center gap-1 shrink-0">
                            <span>{formatPrice(d.price)}</span>
                            {active && <Check className="w-3 h-3 text-[#E5C67D]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bespoke-date"
                    className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#6C6560] mb-1"
                  >
                    Celebration / Event Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-[#6C6560] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="bespoke-date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-white border border-black/12 text-xs text-[#1A1817] focus:outline-none focus:border-[#0B5C3C]"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#ECEBE7]/70 border border-black/8 space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#1A1817]">
                  <Ruler className="w-3.5 h-3.5 text-[#0B5C3C]" />
                  <span>Optional Measurements (Inches)</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    aria-label="Bust measurement in inches"
                    value={bust}
                    onChange={(e) => setBust(e.target.value)}
                    placeholder="Bust (e.g. 36)"
                    className="h-9 px-3 rounded-lg bg-white border border-black/10 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                  <input
                    type="text"
                    aria-label="Waist measurement in inches"
                    value={waist}
                    onChange={(e) => setWaist(e.target.value)}
                    placeholder="Waist (e.g. 30)"
                    className="h-9 px-3 rounded-lg bg-white border border-black/10 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                  <input
                    type="text"
                    aria-label="Hip measurement in inches"
                    value={hip}
                    onChange={(e) => setHip(e.target.value)}
                    placeholder="Hip (e.g. 39)"
                    className="h-9 px-3 rounded-lg bg-white border border-black/10 text-xs focus:outline-none focus:border-[#0B5C3C]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="bespoke-notes"
                  className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#6C6560] mb-1"
                >
                  Customization & Styling Requests
                </label>
                <textarea
                  id="bespoke-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share preferred kurta length, sleeve finish, dupatta tassel colour..."
                  className="w-full p-3 rounded-xl bg-white border border-black/12 text-xs text-[#1A1817] placeholder:text-[#8A837C] focus:outline-none focus:border-[#0B5C3C]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#0B5C3C] hover:bg-[#08472E] text-white text-xs font-bold uppercase tracking-[0.2em] shadow-md transition-all active:scale-[0.99] cursor-pointer"
              >
                Send Bespoke Atelier Request
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
