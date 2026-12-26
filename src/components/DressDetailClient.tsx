"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Heart,
  Minus,
  Plus,
  RotateCw,
  Ruler,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { DRESSES, SIZES, type DressProduct } from "@/data/dresses";
import { useStore, type DressSize } from "@/context/StoreContext";
import BrandLogo from "@/components/BrandLogo";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

export default function DressDetailClient({ dress }: { dress: DressProduct }) {
  const router = useRouter();
  const {
    addToCart,
    wishlist,
    toggleWishlist,
    triggerBagFlight,
    isBagOpen,
    setIsBagOpen,
    isWishlistOpen,
    isAccountOpen,
    totalItems,
    formatPrice,
    registerCartTarget,
    returnOrigin,
    returnToOrigin,
  } = useStore();

  const [selectedViewIdx, setSelectedViewIdx] = useState(0);
  const [activePose, setActivePose] = useState<"front" | "back">("front");
  const [selectedSize, setSelectedSize] = useState<DressSize>("M");
  const [quantity, setQuantity] = useState(1);
  const [useCustomFit, setUseCustomFit] = useState(false);
  const [bust, setBust] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [lengthSpec, setLengthSpec] = useState("");
  const [tailorNotes, setTailorNotes] = useState("");
  const [openAccordion, setOpenAccordion] = useState<"details" | "care" | null>("details");
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frontWrapRef = useRef<HTMLDivElement>(null);
  const backWrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const panelStaggerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const detailCartTargetRef = useRef<HTMLButtonElement>(null);
  const detailCartHaloRef = useRef<HTMLSpanElement>(null);
  const heartBtnRef = useRef<HTMLButtonElement>(null);
  const qtyValueRef = useRef<HTMLSpanElement>(null);
  const tailorBoxRef = useRef<HTMLDivElement>(null);
  const sizeGuideRef = useRef<HTMLDivElement>(null);
  const detailsAccRef = useRef<HTMLDivElement>(null);
  const careAccRef = useRef<HTMLDivElement>(null);

  const isWishlisted = wishlist.includes(dress.id);

  // Support Escape key to return straight back to originating section & scroll position
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isBagOpen && !isWishlistOpen && !isAccountOpen) {
        returnToOrigin();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isBagOpen, isWishlistOpen, isAccountOpen, returnToOrigin]);

  // Register panel bag button for signature bag transfer target
  useEffect(() => {
    registerCartTarget("detail", detailCartTargetRef.current);
    return () => registerCartTarget("detail", null);
  }, [registerCartTarget]);

  const computeDetailOffsets = (w: number, stageWInput?: number) => {
    const isDesktop = w >= 1024;
    if (isDesktop) {
      const estimatedPanel = Math.min(Math.max(w * 0.31, 400), 465);
      const stageW = stageWInput && stageWInput > 0 ? stageWInput : w - estimatedPanel;
      const spreadX = Math.min(Math.max(stageW * 0.165, 108), 168);
      return {
        isDesktop,
        frontCenterX: -spreadX * 0.66,
        backCenterX: spreadX * 0.92,
        yOffset: 0,
        focusScale: 1.02,
        restScale: 0.78,
      };
    }
    const stageW = stageWInput && stageWInput > 0 ? stageWInput : w;
    return {
      isDesktop,
      frontCenterX: -Math.min(stageW * 0.17, 74),
      backCenterX: Math.min(stageW * 0.19, 80),
      yOffset: 0,
      focusScale: 0.96,
      restScale: 0.78,
    };
  };

  // Entrance choreography matching HeroShowcase split detail view (~70/30 canvas-to-panel)
  useGSAP(
    () => {
      if (typeof window === "undefined") return;
      const w = window.innerWidth;
      const stageW = stageRef.current?.clientWidth;
      const layout = computeDetailOffsets(w, stageW);

      if (frontWrapRef.current) {
        gsap.set(frontWrapRef.current, { xPercent: -50, yPercent: -50 });
        gsap.fromTo(
          frontWrapRef.current,
          {
            x: layout.frontCenterX - 90,
            y: layout.yOffset,
            scale: layout.focusScale * 0.94,
            opacity: 0.25,
          },
          {
            x: layout.frontCenterX,
            y: layout.yOffset,
            scale: activePose === "front" ? layout.focusScale : layout.restScale,
            opacity: activePose === "front" ? 1 : 0.78,
            duration: 0.72,
            ease: "back.out(1.2)",
          }
        );
      }

      if (backWrapRef.current) {
        gsap.set(backWrapRef.current, { xPercent: -50, yPercent: -50 });
        gsap.fromTo(
          backWrapRef.current,
          {
            x: layout.backCenterX + 56,
            y: layout.yOffset + 24,
            scale: layout.restScale * 0.88,
            opacity: 0,
          },
          {
            x: activePose === "back" ? layout.frontCenterX : layout.backCenterX,
            y: layout.yOffset + (activePose === "back" ? 0 : 12),
            scale: activePose === "back" ? layout.focusScale : layout.restScale,
            opacity: activePose === "back" ? 1 : 0.92,
            duration: 0.72,
            delay: 0.08,
            ease: "back.out(1.25)",
          }
        );
      }

      const items = panelStaggerRefs.current.filter(Boolean);
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.035,
            ease: "power3.out",
          }
        );
      }

      const onResize = () => {
        const cur = computeDetailOffsets(window.innerWidth, stageRef.current?.clientWidth);
        if (frontWrapRef.current && backWrapRef.current) {
          gsap.set(frontWrapRef.current, {
            x: activePose === "front" ? cur.frontCenterX : cur.backCenterX,
            y: cur.yOffset + (activePose === "front" ? 0 : 12),
            scale: activePose === "front" ? cur.focusScale : cur.restScale,
          });
          gsap.set(backWrapRef.current, {
            x: activePose === "back" ? cur.frontCenterX : cur.backCenterX,
            y: cur.yOffset + (activePose === "back" ? 0 : 12),
            scale: activePose === "back" ? cur.focusScale : cur.restScale,
          });
        }
      };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    },
    { scope: pageRef, dependencies: [dress.id] }
  );

  // Subtle front <-> back pose elastic swap animation
  const toggleFrontBackPose = (target?: "front" | "back") => {
    const next = target ?? (activePose === "front" ? "back" : "front");
    setActivePose(next);
    if (next === "back" && selectedViewIdx >= 2) {
      setSelectedViewIdx(0);
    }

    if (typeof window === "undefined" || !frontWrapRef.current || !backWrapRef.current) return;
    const layout = computeDetailOffsets(window.innerWidth, stageRef.current?.clientWidth);

    if (next === "back") {
      gsap.to(frontWrapRef.current, {
        x: layout.backCenterX,
        y: layout.yOffset + 12,
        scale: layout.restScale,
        opacity: 0.78,
        zIndex: 18,
        duration: 0.72,
        ease: "power3.inOut",
      });
      gsap.to(backWrapRef.current, {
        x: layout.frontCenterX,
        y: layout.yOffset,
        scale: layout.focusScale,
        opacity: 1,
        zIndex: 25,
        duration: 0.74,
        ease: "back.out(1.2)",
      });
    } else {
      gsap.to(backWrapRef.current, {
        x: layout.backCenterX,
        y: layout.yOffset + 12,
        scale: layout.restScale,
        opacity: 0.92,
        zIndex: 18,
        duration: 0.72,
        ease: "power3.inOut",
      });
      gsap.to(frontWrapRef.current, {
        x: layout.frontCenterX,
        y: layout.yOffset,
        scale: layout.focusScale,
        opacity: 1,
        zIndex: 25,
        duration: 0.74,
        ease: "back.out(1.2)",
      });
    }
  };

  // GSAP Accordions & Toggle Expanders
  useGSAP(
    () => {
      if (!tailorBoxRef.current) return;
      if (useCustomFit) {
        gsap.set(tailorBoxRef.current, { display: "block" });
        gsap.fromTo(
          tailorBoxRef.current,
          { height: 0, opacity: 0 },
          { height: "auto", opacity: 1, duration: 0.34, ease: "power3.out" }
        );
      } else {
        gsap.to(tailorBoxRef.current, {
          height: 0,
          opacity: 0,
          duration: 0.24,
          ease: "power2.in",
          onComplete: () => {
            if (tailorBoxRef.current) gsap.set(tailorBoxRef.current, { display: "none" });
          },
        });
      }
    },
    { scope: pageRef, dependencies: [useCustomFit] }
  );

  useGSAP(
    () => {
      if (!sizeGuideRef.current) return;
      if (showSizeGuide) {
        gsap.set(sizeGuideRef.current, { display: "block" });
        gsap.fromTo(
          sizeGuideRef.current,
          { height: 0, opacity: 0 },
          { height: "auto", opacity: 1, duration: 0.32, ease: "power3.out" }
        );
      } else {
        gsap.to(sizeGuideRef.current, {
          height: 0,
          opacity: 0,
          duration: 0.22,
          ease: "power2.in",
          onComplete: () => {
            if (sizeGuideRef.current) gsap.set(sizeGuideRef.current, { display: "none" });
          },
        });
      }
    },
    { scope: pageRef, dependencies: [showSizeGuide] }
  );

  useGSAP(
    () => {
      if (detailsAccRef.current) {
        if (openAccordion === "details") {
          gsap.set(detailsAccRef.current, { display: "block" });
          gsap.fromTo(
            detailsAccRef.current,
            { height: 0, opacity: 0 },
            { height: "auto", opacity: 1, duration: 0.32, ease: "power3.out" }
          );
        } else {
          gsap.to(detailsAccRef.current, {
            height: 0,
            opacity: 0,
            duration: 0.22,
            ease: "power2.in",
            onComplete: () => {
              if (detailsAccRef.current) gsap.set(detailsAccRef.current, { display: "none" });
            },
          });
        }
      }
      if (careAccRef.current) {
        if (openAccordion === "care") {
          gsap.set(careAccRef.current, { display: "block" });
          gsap.fromTo(
            careAccRef.current,
            { height: 0, opacity: 0 },
            { height: "auto", opacity: 1, duration: 0.32, ease: "power3.out" }
          );
        } else {
          gsap.to(careAccRef.current, {
            height: 0,
            opacity: 0,
            duration: 0.22,
            ease: "power2.in",
            onComplete: () => {
              if (careAccRef.current) gsap.set(careAccRef.current, { display: "none" });
            },
          });
        }
      }
    },
    { scope: pageRef, dependencies: [openAccordion] }
  );

  const handleSelectDetailThumb = (idx: number) => {
    setSelectedViewIdx(idx);
    if (activePose !== "front") {
      toggleFrontBackPose("front");
    } else if (frontWrapRef.current) {
      gsap.fromTo(
        frontWrapRef.current,
        { opacity: 0.55, scale: 0.96 },
        { opacity: 1, scale: window.innerWidth >= 1024 ? 1.01 : 0.66, duration: 0.45, ease: "power2.out" }
      );
    }
  };

  const handleQtyChange = (delta: number) => {
    setQuantity((q) => Math.max(1, Math.min(10, q + delta)));
    if (qtyValueRef.current) {
      gsap.fromTo(
        qtyValueRef.current,
        { scale: 1.3, y: -3 },
        { scale: 1, y: 0, duration: 0.24, ease: "back.out(2)" }
      );
    }
  };

  const handleAdd = () => {
    const customSpecs = useCustomFit
      ? {
          bust: bust || undefined,
          waist: waist || undefined,
          hip: hip || undefined,
          length: lengthSpec || undefined,
          notes: tailorNotes || undefined,
        }
      : undefined;
    addToCart(dress.id, selectedSize, quantity, customSpecs);
    const sourceEl = activePose === "back" ? backWrapRef.current : frontWrapRef.current;
    triggerBagFlight(dress, sourceEl, "detail");
    if (detailCartHaloRef.current) {
      gsap.fromTo(
        detailCartHaloRef.current,
        { scale: 0.85, opacity: 0.9 },
        { scale: 1.45, opacity: 0, duration: 0.55, ease: "power2.out" }
      );
    }
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2400);
  };

  const handleWishlist = () => {
    toggleWishlist(dress.id);
    if (heartBtnRef.current) {
      gsap.fromTo(
        heartBtnRef.current,
        { scale: 1 },
        { scale: 1.32, duration: 0.22, yoyo: true, repeat: 1, ease: "back.out(2.2)" }
      );
    }
  };

  const primaryDetailImage =
    selectedViewIdx === 0
      ? dress.images.front
      : selectedViewIdx === 1
        ? dress.images.angle
        : selectedViewIdx === 2
          ? dress.images.detailTop
          : dress.images.detailHem;

  return (
    <div
      ref={pageRef}
      className="relative w-full min-h-dvh lg:h-dvh lg:overflow-hidden overflow-x-clip flex flex-col lg:flex-row select-none"
      style={{ backgroundColor: dress.heroBg }}
    >
      {/* ================================================================
          GARMENT SHOWCASE STAGE (~70% Area on both Mobile & Desktop)
          ================================================================ */}
      <div
        ref={stageRef}
        className="sticky top-0 lg:relative lg:top-auto z-10 w-full h-[70dvh] lg:h-full lg:flex-1 shrink-0 overflow-hidden"
      >
        {/* Ambient Radial Stage Glow */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 72% 62% at 50% 50%, ${dress.heroRadial}, transparent 72%)`,
          }}
        />
        <div className="paper-grain pointer-events-none absolute inset-0 z-[6] opacity-75" />

        {/* Giant Backdrop Watermark Typography behind Stage Garments */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[8] flex items-center justify-center px-4 overflow-hidden"
        >
          <div
            className="font-display-hero uppercase text-center leading-[0.84] tracking-[-0.025em] opacity-25 text-[clamp(4.2rem,10vw,12rem)]"
            style={{ color: dress.accentColor }}
          >
            <span className="block whitespace-nowrap">{dress.shortLine1}</span>
            <span className="block whitespace-nowrap">{dress.shortLine2}</span>
          </div>
        </div>

        {/* Top Left Back Pill & Top Right Flip View Pill */}
        <button
          type="button"
          onClick={returnToOrigin}
          className="
            absolute top-3 left-3 md:top-7 md:left-9 z-40
            inline-flex items-center gap-1.5 md:gap-2 px-3.5 py-2 md:px-4 md:py-2 rounded-full
            bg-white/85 hover:bg-white text-[#1A1817] text-[10px] md:text-[11px] font-semibold
            uppercase tracking-[0.14em] md:tracking-[0.16em] backdrop-blur-md border border-black/10
            shadow-sm transition-all cursor-pointer group
          "
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span className="hidden sm:inline">
            {returnOrigin.path === "/" ? "Back" : "Back to Collection"}
          </span>
          <span className="sm:hidden">Back</span>
        </button>

        <div className="absolute top-3 right-3 md:top-7 md:right-7 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFrontBackPose()}
            className="
              inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full
              bg-white/85 hover:bg-white text-[#1A1817] text-[10px] font-semibold
              uppercase tracking-[0.14em] md:tracking-[0.16em] backdrop-blur-md border border-black/10
              shadow-sm transition-all cursor-pointer
            "
          >
            <RotateCw className="w-3 h-3" />
            <span className="hidden sm:inline">
              {activePose === "front" ? "Front · Flip to Back" : "Back · Flip to Front"}
            </span>
            <span className="sm:hidden">
              {activePose === "front" ? "Flip Back" : "Flip Front"}
            </span>
          </button>
        </div>

        {/* Stage Garments (Dual Front + Back Centered in 70% Showcase Stage) */}
        <div
          ref={frontWrapRef}
          onClick={() => toggleFrontBackPose()}
          role="button"
          tabIndex={0}
          aria-label="Click to swap between front and back dress view"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") toggleFrontBackPose();
          }}
          className="
            group absolute top-[50%] left-1/2 z-[25]
            h-[78%] lg:h-[82%] max-h-[750px] aspect-[1530/2720]
            origin-center cursor-pointer will-change-transform flex items-center justify-center
          "
        >
          {selectedViewIdx < 2 ? (
            <>
              <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[56%] h-4 rounded-full bg-black/22 blur-md" />
              <img
                src={primaryDetailImage}
                alt={`${dress.fullName} front view`}
                draggable={false}
                className="relative z-10 w-full h-full object-contain object-center drop-shadow-[14px_24px_26px_rgba(0,0,0,0.2)] transition-transform duration-500 group-hover:scale-[1.015]"
              />
            </>
          ) : (
            <div className="relative w-[92%] h-[76%] rounded-[28px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.2)] border-4 border-white/85 bg-[#FAF9F6]">
              <img
                src={primaryDetailImage}
                alt={`${dress.fullName} craft detail`}
                draggable={false}
                className={`w-full h-full ${
                  selectedViewIdx === 2
                    ? "object-cover object-center"
                    : "object-cover object-bottom"
                } transition-transform duration-700 group-hover:scale-105`}
              />
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/65 text-white text-[10px] uppercase tracking-[0.16em] backdrop-blur-md whitespace-nowrap">
                {selectedViewIdx === 2 ? "Artisanal Craft Macro" : "Lower Hem & Salwar"}
              </span>
            </div>
          )}
        </div>

        <div
          ref={backWrapRef}
          onClick={() => toggleFrontBackPose()}
          role="button"
          tabIndex={0}
          aria-label="Click to bring back view forward"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") toggleFrontBackPose();
          }}
          className="
            group absolute top-[50%] left-1/2 z-[18]
            h-[78%] lg:h-[82%] max-h-[750px] aspect-[1530/2720]
            origin-center cursor-pointer will-change-transform
          "
        >
          <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[52%] h-3.5 rounded-full bg-black/18 blur-md" />
          <img
            src={dress.images.back}
            alt={`${dress.fullName} back view`}
            draggable={false}
            className="relative z-10 w-full h-full object-contain object-center drop-shadow-[10px_18px_22px_rgba(0,0,0,0.16)] transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
      </div>

      {/* ================================================================
          RIGHT / BOTTOM DETAILS PANEL (~30% Panel, Flows Smoothly on Mobile)
          ================================================================ */}
      <aside
        ref={panelRef}
        className="
          panel-scroll pointer-events-auto relative z-30
          w-full lg:w-[31%] lg:min-w-[400px] lg:max-w-[465px] lg:h-full
          bg-[#FAF9F6] border-t lg:border-t-0 lg:border-l border-black/10
          shadow-[0_-18px_50px_rgba(0,0,0,0.12)] lg:shadow-[-24px_0_60px_rgba(0,0,0,0.08)]
          rounded-t-[28px] lg:rounded-none -mt-5 lg:mt-0
          lg:overflow-y-auto px-5 pt-2.5 pb-6 md:px-7 md:py-5
        "
      >
        <div className="lg:hidden w-10 h-1 rounded-full bg-black/15 mx-auto mb-2.5" />
        {/* Top Breadcrumb + Bag & Close */}
        <div
          ref={(el) => {
            panelStaggerRefs.current[0] = el;
          }}
          className="flex items-center justify-between gap-4 pb-3.5 border-b border-black/8"
        >
          <p className="text-[10px] md:text-[11px] font-medium uppercase tracking-[0.18em] text-[#6C6560] truncate">
            <Link href="/" className="hover:text-[#1A1817]">
              HOME
            </Link>{" "}
            / {dress.category.toUpperCase()} /{" "}
            <span className="text-[#1A1817] font-semibold">NAZARAT</span>
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              ref={detailCartTargetRef}
              type="button"
              onClick={() => setIsBagOpen(true)}
              aria-label="Open shopping bag"
              className="relative h-8 px-3 rounded-full bg-[#0B5C3C] hover:bg-[#08472E] text-white flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] shadow-xs transition-colors cursor-pointer"
            >
              <span
                ref={detailCartHaloRef}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#D9B15F] opacity-0"
              />
              <ShoppingBag className="w-3.5 h-3.5 text-[#E5C67D]" />
              <span>{totalItems}</span>
            </button>
            <button
              type="button"
              onClick={returnToOrigin}
              aria-label="Close product view and return"
              className="w-8 h-8 rounded-full border border-black/12 flex items-center justify-center text-[#1A1817] hover:bg-black/5 hover:rotate-90 transition-all duration-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Title & Rating */}
        <div
          ref={(el) => {
            panelStaggerRefs.current[1] = el;
          }}
          className="pt-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <BrandLogo className="h-9 w-auto" />
              <div>
                <span className="text-sm font-bold uppercase tracking-[0.28em] text-[#1A1817]">
                  NAZARAT
                </span>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#6C6560] mt-0.5">
                  Luxury Ethnic Couture · {dress.category}
                </p>
              </div>
            </div>
            <span
              className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
              style={{ backgroundColor: dress.accentColor }}
            >
              First Order 50%
            </span>
          </div>

          <h1 className="font-editorial text-2xl sm:text-[26px] lg:text-[29px] leading-[1.06] font-semibold text-[#1A1817] mt-1.5">
            {dress.fullName}
          </h1>
          <p className="text-xs md:text-sm text-[#57514D] mt-0.5">{dress.subtitle}</p>

          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-0.5 text-[#C7932B]">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star key={idx} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            <span className="text-xs font-semibold text-[#1A1817]">
              {dress.rating.toFixed(1)}
            </span>
            <span className="text-xs text-[#6C6560]">({dress.reviewsCount} Reviews)</span>
          </div>
        </div>

        {/* Pricing */}
        <div
          ref={(el) => {
            panelStaggerRefs.current[2] = el;
          }}
          className="pt-3 pb-3 border-b border-black/8"
        >
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="text-2xl md:text-[26px] font-bold tracking-tight text-[#1A1817]">
              {formatPrice(dress.price)}
            </span>
            <span className="text-sm text-[#8A837C] line-through">
              MRP {formatPrice(dress.mrp)}
            </span>
            <span
              className="text-xs font-bold tracking-[0.08em]"
              style={{ color: dress.accentColor }}
            >
              ({dress.discountPercent}% OFF)
            </span>
          </div>
          <p className="text-[11px] text-[#6C6560] mt-1">
            Inclusive of all taxes · 50% first-purchase atelier privilege unlocks in bag
          </p>
        </div>

        {/* Detail Views 4-Card Switcher */}
        <div
          ref={(el) => {
            panelStaggerRefs.current[3] = el;
          }}
          className="pt-3"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1A1817]">
              DETAIL VIEWS
            </span>
            <button
              type="button"
              onClick={() => toggleFrontBackPose()}
              className="text-[11px] font-semibold underline underline-offset-4 cursor-pointer"
              style={{ color: dress.accentColor }}
            >
              {activePose === "front" ? "Swap to Back View" : "Swap to Front View"}
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {[
              {
                idx: 0,
                label: "Front",
                src: dress.images.front,
                imgClass: "object-contain pt-1",
              },
              {
                idx: 1,
                label: "Silhouette",
                src: dress.images.angle,
                imgClass: "object-contain pt-1",
              },
              {
                idx: 2,
                label: "Craft",
                src: dress.images.detailTop,
                imgClass: "object-cover object-center scale-110",
              },
              {
                idx: 3,
                label: "Hem",
                src: dress.images.detailHem,
                imgClass: "object-cover object-bottom scale-110",
              },
            ].map((thumb) => {
              const isActive = selectedViewIdx === thumb.idx && activePose === "front";
              return (
                <button
                  key={thumb.idx}
                  type="button"
                  onClick={() => handleSelectDetailThumb(thumb.idx)}
                  className="group flex flex-col items-center gap-1 cursor-pointer focus:outline-none"
                >
                  <div
                    className={`
                      w-full rounded-xl overflow-hidden bg-[#ECEBE7]/80 aspect-[3/4] border transition-all
                      ${
                        isActive
                          ? "ring-2 ring-offset-1 border-transparent shadow-sm"
                          : "border-black/10 group-hover:border-black/35"
                      }
                    `}
                    style={
                      isActive
                        ? { ["--tw-ring-color" as string]: dress.accentColor }
                        : undefined
                    }
                  >
                    <img
                      src={thumb.src}
                      alt={`${dress.fullName} ${thumb.label}`}
                      className={`w-full h-full ${thumb.imgClass} transition-transform duration-300 group-hover:scale-105`}
                    />
                  </div>
                  <span
                    className={`text-[10px] tracking-wide ${
                      isActive ? "font-bold text-[#1A1817]" : "text-[#6C6560]"
                    }`}
                  >
                    {thumb.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* All 10 Couture Hue Switcher */}
        <div
          ref={(el) => {
            panelStaggerRefs.current[4] = el;
          }}
          className="pt-3"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1A1817] mb-2">
            COLOR:{" "}
            <span className="font-normal text-[#6C6560]">{dress.swatchName}</span>
          </p>
          <div className="flex items-center gap-2.5 flex-wrap">
            {DRESSES.map((other) => {
              const isCurrent = other.id === dress.id;
              return (
                <button
                  key={other.id}
                  type="button"
                  title={other.fullName}
                  aria-label={`View ${other.fullName}`}
                  onClick={() => router.push(`/dresses/${other.slug}`)}
                  className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                    isCurrent
                      ? "ring-2 ring-offset-2 ring-[#1A1817] scale-110"
                      : "border-black/15 hover:scale-110"
                  }`}
                  style={{ backgroundColor: other.swatchHex }}
                />
              );
            })}
          </div>
        </div>

        {/* Size Selector & Animated Size Guide */}
        <div
          ref={(el) => {
            panelStaggerRefs.current[5] = el;
          }}
          className="pt-3"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1A1817]">
              SIZE
            </span>
            <button
              type="button"
              onClick={() => setShowSizeGuide((v) => !v)}
              className="text-[11px] font-medium text-[#6C6560] hover:text-[#1A1817] underline underline-offset-4 cursor-pointer"
            >
              {showSizeGuide ? "Hide Size Guide" : "Size Guide ↗"}
            </button>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {SIZES.map((sz) => {
              const active = selectedSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`py-2 rounded-lg text-xs font-semibold tracking-wider border transition-all active:scale-95 cursor-pointer ${
                    active
                      ? "text-white border-transparent shadow-sm"
                      : "bg-white text-[#1A1817] border-black/12 hover:border-black/35"
                  }`}
                  style={active ? { backgroundColor: dress.accentColor } : undefined}
                >
                  {sz}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] font-medium mt-1.5" style={{ color: dress.accentColor }}>
            Only {dress.stockLeft[selectedSize]} remaining in size {selectedSize}
          </p>

          <div ref={sizeGuideRef} style={{ display: "none", overflow: "hidden" }}>
            <div className="mt-2.5 p-3 rounded-xl bg-white border border-black/10 text-[11px] text-[#49433E]">
              <div className="flex justify-between font-semibold text-[#1A1817] pb-1.5 border-b border-black/8">
                <span>Size</span>
                <span>Bust (in)</span>
                <span>Waist (in)</span>
                <span>Kurta Len</span>
              </div>
              {[
                ["XS", "34", "28", '44"'],
                ["S", "36", "30", '44.5"'],
                ["M", "38", "32", '45"'],
                ["L", "40", "34", '45.5"'],
                ["XL", "42", "36", '46"'],
              ].map(([s, b, w, l]) => (
                <div
                  key={s}
                  className="flex justify-between py-1 border-b border-black/5 last:border-0"
                >
                  <span className="font-semibold">{s}</span>
                  <span>{b}</span>
                  <span>{w}</span>
                  <span>{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Custom Atelier Tailoring Notes Accordion */}
        <div className="mt-3 p-3 rounded-2xl bg-[#ECEBE7]/75 border border-black/8">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="flex items-center gap-2 text-xs font-bold text-[#1A1817]">
              <Ruler className="w-3.5 h-3.5 text-[#0B5C3C]" />
              <span>Add Custom Atelier Tailoring Notes</span>
            </span>
            <input
              type="checkbox"
              checked={useCustomFit}
              onChange={(e) => setUseCustomFit(e.target.checked)}
              className="w-4 h-4 accent-[#0B5C3C] cursor-pointer"
            />
          </label>

          <div ref={tailorBoxRef} style={{ display: "none", overflow: "hidden" }}>
            <div className="space-y-2 pt-2.5 mt-2 border-t border-black/8">
              <div className="grid grid-cols-4 gap-1.5">
                <input
                  type="text"
                  value={bust}
                  onChange={(e) => setBust(e.target.value)}
                  placeholder="Bust (in)"
                  className="h-8 px-2.5 rounded-lg bg-white border border-black/12 text-[11px] focus:outline-none focus:border-[#0B5C3C]"
                />
                <input
                  type="text"
                  value={waist}
                  onChange={(e) => setWaist(e.target.value)}
                  placeholder="Waist (in)"
                  className="h-8 px-2.5 rounded-lg bg-white border border-black/12 text-[11px] focus:outline-none focus:border-[#0B5C3C]"
                />
                <input
                  type="text"
                  value={hip}
                  onChange={(e) => setHip(e.target.value)}
                  placeholder="Hip (in)"
                  className="h-8 px-2.5 rounded-lg bg-white border border-black/12 text-[11px] focus:outline-none focus:border-[#0B5C3C]"
                />
                <input
                  type="text"
                  value={lengthSpec}
                  onChange={(e) => setLengthSpec(e.target.value)}
                  placeholder="Length"
                  className="h-8 px-2.5 rounded-lg bg-white border border-black/12 text-[11px] focus:outline-none focus:border-[#0B5C3C]"
                />
              </div>
              <input
                type="text"
                value={tailorNotes}
                onChange={(e) => setTailorNotes(e.target.value)}
                placeholder="Sleeve or neckline adjustment preference..."
                className="w-full h-8 px-2.5 rounded-lg bg-white border border-black/12 text-[11px] focus:outline-none focus:border-[#0B5C3C]"
              />
            </div>
          </div>
        </div>

        {/* Quantity + Add to Bag + Wishlist */}
        <div
          ref={(el) => {
            panelStaggerRefs.current[6] = el;
          }}
          className="pt-3.5 flex items-center gap-3"
        >
          <div className="flex items-center border border-black/15 rounded-xl bg-white h-11 px-2">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => handleQtyChange(-1)}
              className="w-8 h-8 flex items-center justify-center text-[#1A1817] hover:bg-black/5 rounded-lg cursor-pointer transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span ref={qtyValueRef} className="w-8 text-center text-sm font-semibold inline-block">
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => handleQtyChange(1)}
              className="w-8 h-8 flex items-center justify-center text-[#1A1817] hover:bg-black/5 rounded-lg cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="
              flex-1 h-11 rounded-xl text-white text-xs font-bold uppercase tracking-[0.2em]
              flex items-center justify-center gap-2 shadow-md
              transition-all duration-300 hover:brightness-110 active:scale-[0.98] cursor-pointer
            "
            style={{ backgroundColor: addedFeedback ? "#0B5C3C" : "#1A1817" }}
          >
            {addedFeedback ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
            <span>{addedFeedback ? "Added to Bag" : "Add to Bag"}</span>
          </button>

          <button
            ref={heartBtnRef}
            type="button"
            onClick={handleWishlist}
            aria-label="Save to wishlist"
            className="w-11 h-11 rounded-xl border border-black/15 bg-white flex items-center justify-center hover:border-black/40 transition-colors cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted ? "fill-[#751524] text-[#751524]" : "text-[#1A1817]"
              }`}
            />
          </button>
        </div>

        {addedFeedback && (
          <div className="mt-2.5 flex items-center justify-between px-4 py-2 rounded-xl bg-[#0B5C3C]/10 text-[#0B5C3C] text-xs font-medium">
            <span>Piece added to your Nazarat signature bag.</span>
            <div className="flex items-center gap-3">
              <Link href="/cart" className="font-bold underline underline-offset-4">
                Cart Page
              </Link>
              <button
                type="button"
                onClick={() => setIsBagOpen(true)}
                className="font-bold underline underline-offset-4 cursor-pointer"
              >
                Open Bag ({totalItems})
              </button>
            </div>
          </div>
        )}

        {/* GSAP Animated Accordions */}
        <div
          ref={(el) => {
            panelStaggerRefs.current[7] = el;
          }}
          className="mt-4 border-t border-black/10 divide-y divide-black/10"
        >
          <div>
            <button
              type="button"
              onClick={() =>
                setOpenAccordion((curr) => (curr === "details" ? null : "details"))
              }
              className="w-full py-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-[0.16em] text-[#1A1817] cursor-pointer"
            >
              <span>Product Details & Fabric</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-300 ${
                  openAccordion === "details" ? "rotate-180" : ""
                }`}
              />
            </button>
            <div ref={detailsAccRef} style={{ display: "block", overflow: "hidden" }}>
              <div className="pb-3.5 space-y-1.5 text-xs text-[#554F4B] leading-relaxed">
                <p>
                  <strong className="text-[#1A1817]">Fabric:</strong> {dress.fabric}
                </p>
                <p>
                  <strong className="text-[#1A1817]">Artisanal Craft:</strong> {dress.craft}
                </p>
                <ul className="list-disc pl-4 space-y-1">
                  {dress.details.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setOpenAccordion((curr) => (curr === "care" ? null : "care"))}
              className="w-full py-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-[0.16em] text-[#1A1817] cursor-pointer"
            >
              <span>Garment Care & Preservation</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-300 ${
                  openAccordion === "care" ? "rotate-180" : ""
                }`}
              />
            </button>
            <div ref={careAccRef} style={{ display: "none", overflow: "hidden" }}>
              <ul className="pb-3.5 list-disc pl-4 space-y-1 text-xs text-[#554F4B] leading-relaxed">
                {dress.care.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#6C6560]">
          <span className="inline-flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#C7932B]" />
            <span>Complimentary Express Shipping · 14-Day Returns</span>
          </span>
          <Link
            href="/cart"
            className="font-semibold text-[#0B5C3C] underline underline-offset-4 shrink-0"
          >
            Go to Bag ↗
          </Link>
        </div>
      </aside>
    </div>
  );
}
