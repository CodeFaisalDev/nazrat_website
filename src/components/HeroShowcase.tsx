"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCw,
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

const SWATCH_IDS = [5, 2, 9, 3, 1, 8];

function getRelativeOffset(index: number, activeIndex: number, total: number): number {
  const half = Math.floor(total / 2);
  return ((index - activeIndex + total + half) % total) - half;
}

export default function HeroShowcase() {
  const {
    addToCart,
    wishlist,
    toggleWishlist,
    totalItems,
    formatPrice,
    setIsBagOpen,
    isBagOpen,
    bagPulseTick,
    inspectedRequest,
    clearInspectRequest,
    jumpRequest,
    clearJumpRequest,
    setActiveHeroIndex,
    setIsHeroDetailOpen,
    triggerBagFlight,
    registerCartTarget,
    introPhase,
  } = useStore();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [activePose, setActivePose] = useState<"front" | "back">("front");
  const [selectedViewIdx, setSelectedViewIdx] = useState<number>(0);
  const [selectedSize, setSelectedSize] = useState<DressSize>("M");
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<"details" | "care" | null>(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const activeIndexRef = useRef(0);
  const prevIndexRef = useRef(0);
  const isDetailOpenRef = useRef(false);
  const isBagOpenRef = useRef(false);
  const isAnimatingDetailRef = useRef(false);
  const wheelCooldownUntilRef = useRef(0);
  const reachedEndUntilRef = useRef(0);
  const reachedTopUntilRef = useRef(0);
  const prevScrollYRef = useRef(0);
  const lastDirectionRef = useRef(1);
  const isInitialMountRef = useRef(true);
  const hasHeroEnteredRef = useRef(false);
  const heroIntroTlRef = useRef<gsap.core.Timeline | null>(null);
  const mobileSwipeRef = useRef<HTMLDivElement>(null);
  const prevRenderedIdxRef = useRef(0);
  const titleTransitionTlRef = useRef<gsap.core.Timeline | null>(null);
  const carouselTlsRef = useRef<(gsap.core.Timeline | null)[]>([]);
  const detailFrontTlRef = useRef<gsap.core.Timeline | null>(null);
  const detailBackTlRef = useRef<gsap.core.Timeline | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const heroGlowRef = useRef<HTMLDivElement>(null);
  const topLeftCopyRef = useRef<HTMLDivElement>(null);
  const topRightCopyRef = useRef<HTMLDivElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const outgoingTitleRef = useRef<HTMLDivElement>(null);
  const outgoingLine1Ref = useRef<HTMLSpanElement>(null);
  const outgoingLine2Ref = useRef<HTMLSpanElement>(null);
  const titleInnerRef = useRef<HTMLDivElement>(null);
  const titleLine1Ref = useRef<HTMLSpanElement>(null);
  const titleLine2Ref = useRef<HTMLSpanElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const bottomMetaRef = useRef<HTMLDivElement>(null);
  const carouselStageRef = useRef<HTMLDivElement>(null);
  const dressRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Split detail view layers
  const detailStageRef = useRef<HTMLDivElement>(null);
  const detailFrontWrapRef = useRef<HTMLDivElement>(null);
  const detailBackWrapRef = useRef<HTMLDivElement>(null);
  const detailCartTargetRef = useRef<HTMLButtonElement>(null);
  const detailCartHaloRef = useRef<HTMLSpanElement>(null);
  const detailBackHintRef = useRef<HTMLButtonElement>(null);
  const detailSwapPillRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const panelStaggerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const activeDress = DRESSES[activeIndex];
  const isWishlisted = wishlist.includes(activeDress.id);

  useEffect(() => {
    isBagOpenRef.current = isBagOpen;
  }, [isBagOpen]);

  const primaryDetailImage = useMemo(() => {
    switch (selectedViewIdx) {
      case 1:
        return activeDress.images.angle;
      case 2:
        return activeDress.images.detailTop;
      case 3:
        return activeDress.images.detailHem;
      default:
        return activeDress.images.front;
    }
  }, [activeDress, selectedViewIdx]);

  // Preload adjacent dress images
  useEffect(() => {
    if (typeof window === "undefined") return;
    const indices = [
      activeIndex,
      (activeIndex + 1) % DRESSES.length,
      (activeIndex - 1 + DRESSES.length) % DRESSES.length,
    ];
    indices.forEach((idx) => {
      const d = DRESSES[idx];
      [d.images.front, d.images.back, d.images.angle].forEach((src) => {
        const img = new window.Image();
        img.src = src;
      });
    });
  }, [activeIndex]);

  // Smooth Slow-Start -> Fast-Rush -> Single Bounce Cushion Carousel
  const positionCarousel = useCallback(
    (newIdx: number, prevIdx: number, immediate = false) => {
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const isTablet = typeof window !== "undefined" && window.innerWidth < 1100;
      const innerVw = isMobile ? 37 : isTablet ? 34 : 35;
      const outerVw = isMobile ? 64 : isTablet ? 46 : 46;
      const edgeVw = isMobile ? 84 : 62;
      const total = DRESSES.length;

      const getSlotProps = (rel: number) => {
        if (rel === 0) {
          return {
            xVw: 0,
            y: isMobile ? "-3vh" : "0vh",
            scale: isMobile ? 0.94 : 1,
            opacity: 1,
            zIndex: 30,
          };
        }
        if (rel === -1 || rel === 1) {
          return {
            xVw: (rel < 0 ? -1 : 1) * innerVw,
            y: isMobile ? "-3vh" : "0vh",
            scale: isMobile ? 0.56 : 0.62,
            opacity: isMobile ? 0 : 0.9,
            zIndex: 20,
          };
        }
        if (rel === -2 || rel === 2) {
          return {
            xVw: (rel < 0 ? -1 : 1) * outerVw,
            y: isMobile ? "-2vh" : "0vh",
            scale: isMobile ? 0.34 : 0.4,
            opacity: isMobile ? 0 : 0.72,
            zIndex: 10,
          };
        }
        const sign = rel < 0 ? -1 : 1;
        return {
          xVw: sign * edgeVw,
          y: isMobile ? "-2vh" : "0vh",
          scale: 0.28,
          opacity: 0,
          zIndex: 2,
        };
      };

      const stepDiff = getRelativeOffset(newIdx, prevIdx, total);
      const travelSign = stepDiff >= 0 ? -1 : 1; // +index moves dresses right-to-left (-1)

      DRESSES.forEach((_, i) => {
        const el = dressRefs.current[i];
        if (!el) return;

        carouselTlsRef.current[i]?.kill();

        const newRel = getRelativeOffset(i, newIdx, total);
        const prevRel = getRelativeOffset(i, prevIdx, total);
        const target = getSlotProps(newRel);

        if (immediate) {
          gsap.set(el, {
            xPercent: -50,
            yPercent: -50,
            x: `${target.xVw}vw`,
            y: target.y,
            scale: target.scale,
            scaleX: 1,
            scaleY: 1,
            skewX: 0,
            opacity: target.opacity,
            zIndex: target.zIndex,
            force3D: true,
          });
          return;
        }

        // Prevent backside wrap-around items from crossing center
        if (Math.abs(newRel - prevRel) > 3) {
          const entrySide = newRel > 0 ? 1 : -1;
          gsap.set(el, {
            xPercent: -50,
            yPercent: -50,
            x: `${entrySide * edgeVw}vw`,
            y: isMobile ? "-2vh" : "0vh",
            scale: 0.28,
            scaleX: 1,
            scaleY: 1,
            skewX: 0,
            opacity: 0,
            zIndex: 2,
          });
        }

        const isCenterTarget = newRel === 0;
        const impactOvershootVw = isCenterTarget ? (isMobile ? 5.0 : 4.2) : 1.6;
        const impactX = `${target.xVw + travelSign * impactOvershootVw}vw`;
        const restX = `${target.xVw}vw`;

        const tl = gsap.timeline();
        carouselTlsRef.current[i] = tl;

        // Opacity ramps smoothly upfront
        tl.to(
          el,
          {
            opacity: target.opacity,
            zIndex: target.zIndex,
            duration: 0.46,
            ease: "power2.out",
          },
          0
        );

        // Phase 1: Slow start -> accelerate smoothly past target into soft elastic cushion
        tl.to(
          el,
          {
            xPercent: -50,
            yPercent: -50,
            x: impactX,
            y: target.y,
            scale: isCenterTarget ? target.scale * 1.025 : target.scale,
            scaleX: isCenterTarget ? 0.96 : 0.98,
            scaleY: isCenterTarget ? 1.03 : 1.015,
            skewX: isCenterTarget ? travelSign * 3.0 : travelSign * 1.4,
            duration: isCenterTarget ? 0.42 : 0.38,
            ease: "power2.in",
            force3D: true,
          },
          0
        );

        // Phase 2: Slow, smooth single rebound gently settling to rest
        tl.to(el, {
          x: restX,
          scale: target.scale,
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          duration: isCenterTarget ? 0.78 : 0.66,
          ease: "power3.out",
          force3D: true,
        });
      });
    },
    []
  );

  // Smooth theme & gradient transition + editorial header motion
  const animateThemeAndTitle = useCallback(
    (dress: DressProduct, direction: number, immediate = false) => {
      if (!heroRef.current || !heroGlowRef.current || !titleInnerRef.current) return;

      if (immediate) {
        gsap.set(heroRef.current, { backgroundColor: dress.heroBg });
        gsap.set(heroGlowRef.current, {
          background: `radial-gradient(circle at 50% 48%, ${dress.heroRadial} 0%, rgba(255,255,255,0) 68%)`,
        });
        gsap.set([topLeftCopyRef.current, topRightCopyRef.current, titleInnerRef.current], {
          color: dress.accentColor,
        });
        gsap.set(titleInnerRef.current, { x: "0vw", y: "0vh", scale: 1, opacity: 1 });
        gsap.set(ctaWrapRef.current, { backgroundColor: dress.accentColor });
        return;
      }

      gsap.to(heroRef.current, {
        backgroundColor: dress.heroBg,
        duration: 0.72,
        ease: "power2.inOut",
      });

      gsap.to(heroGlowRef.current, {
        background: `radial-gradient(circle at 50% 48%, ${dress.heroRadial} 0%, rgba(255,255,255,0) 68%)`,
        duration: 0.78,
        ease: "power2.inOut",
      });

      gsap.to([topLeftCopyRef.current, topRightCopyRef.current, titleInnerRef.current], {
        color: dress.accentColor,
        duration: 0.52,
        ease: "power2.out",
      });

      gsap.to(ctaWrapRef.current, {
        backgroundColor: dress.accentColor,
        duration: 0.52,
        ease: "back.out(1.9)",
      });

      if (topLeftCopyRef.current) {
        gsap.fromTo(
          topLeftCopyRef.current,
          { x: direction >= 0 ? 18 : -18, opacity: 0.25 },
          { x: 0, opacity: 1, duration: 0.56, ease: "power3.out", overwrite: "auto" }
        );
      }
    },
    []
  );

  // Apply magnetic dress transition cleanly
  const applyActiveIndex = useCallback(
    (nextIndex: number) => {
      const normalized = ((nextIndex % DRESSES.length) + DRESSES.length) % DRESSES.length;
      heroIntroTlRef.current?.progress(1).kill();
      const prev = activeIndexRef.current;
      if (normalized === prev) return;

      const diff = getRelativeOffset(normalized, prev, DRESSES.length);
      lastDirectionRef.current = diff >= 0 ? 1 : -1;
      prevIndexRef.current = prev;
      activeIndexRef.current = normalized;
      setActiveIndex(normalized);
      setActiveHeroIndex(normalized);
      positionCarousel(normalized, prev, false);
      animateThemeAndTitle(DRESSES[normalized], diff, false);
    },
    [positionCarousel, animateThemeAndTitle, setActiveHeroIndex]
  );

  // Jump directly to a dress (side clicks, arrows, dots, swatches, index drawer)
  const goToDress = useCallback(
    (targetIdx: number) => {
      const total = DRESSES.length;
      const normalized = ((targetIdx % total) + total) % total;

      if (isDetailOpenRef.current) {
        const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
        prevIndexRef.current = activeIndexRef.current;
        activeIndexRef.current = normalized;
        setActiveIndex(normalized);
        setActiveHeroIndex(normalized);
        setSelectedViewIdx(0);
        setActivePose("front");
        setQuantity(1);
        setAddedFeedback(false);
        animateThemeAndTitle(DRESSES[normalized], 1, false);
        positionCarousel(normalized, prevIndexRef.current, true);

        if (detailFrontWrapRef.current && detailBackWrapRef.current) {
          detailFrontTlRef.current?.kill();
          detailBackTlRef.current?.kill();
          const frontDest = isDesktop ? "-32.5vw" : "-16vw";
          const frontImpact = isDesktop ? "-36vw" : "-18.5vw";
          const backDest = isDesktop ? "-16.5vw" : "16vw";
          const backImpact = isDesktop ? "-18.8vw" : "18.2vw";

          const fTl = gsap.timeline();
          detailFrontTlRef.current = fTl;
          fTl
            .fromTo(
              detailFrontWrapRef.current,
              {
                xPercent: -50,
                yPercent: -50,
                x: isDesktop ? "-12vw" : "-4vw",
                scale: isDesktop ? 0.96 : 0.42,
                opacity: 0.45,
                skewX: -2.5,
                zIndex: 32,
              },
              {
                x: frontImpact,
                y: isDesktop ? "2vh" : "-20dvh",
                scale: isDesktop ? 1.14 : 0.495,
                opacity: 1,
                skewX: -3.2,
                duration: 0.38,
                ease: "power2.in",
              }
            )
            .to(detailFrontWrapRef.current, {
              x: frontDest,
              scale: isDesktop ? 1.12 : 0.48,
              skewX: 0,
              duration: 0.72,
              ease: "power3.out",
            });

          const bTl = gsap.timeline({ delay: 0.06 });
          detailBackTlRef.current = bTl;
          bTl
            .fromTo(
              detailBackWrapRef.current,
              {
                xPercent: -50,
                yPercent: -50,
                x: isDesktop ? "-4vw" : "6vw",
                scale: isDesktop ? 0.85 : 0.36,
                opacity: 0.3,
                zIndex: 22,
              },
              {
                x: backImpact,
                y: isDesktop ? "2vh" : "-19.5dvh",
                scale: isDesktop ? 0.975 : 0.44,
                opacity: 0.96,
                duration: 0.38,
                ease: "power2.in",
              }
            )
            .to(detailBackWrapRef.current, {
              x: backDest,
              scale: isDesktop ? 0.96 : 0.43,
              duration: 0.68,
              ease: "power3.out",
            });
        }
        return;
      }

      if (window.scrollY > 12) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      applyActiveIndex(normalized);
    },
    [applyActiveIndex, animateThemeAndTitle, positionCarousel, setActiveHeroIndex]
  );

  // Open Split Product Detail Panel Choreography (Matching 4.jpg, 5.jpg, 6.jpg)
  const openDetailPanel = useCallback(() => {
    if (isDetailOpenRef.current || isAnimatingDetailRef.current) return;
    heroIntroTlRef.current?.progress(1).kill();
    isAnimatingDetailRef.current = true;
    isDetailOpenRef.current = true;
    setIsDetailOpen(true);
    setIsHeroDetailOpen(true);
    setActivePose("front");
    setSelectedViewIdx(0);
    setQuantity(1);
    setOpenAccordion(null);
    setAddedFeedback(false);

    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    document.body.style.overflow = "hidden";

    const lockedIdx = activeIndexRef.current;
    detailFrontTlRef.current?.kill();
    detailBackTlRef.current?.kill();
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
    const frontTargetX = isDesktop ? "-32.5vw" : "-16vw";
    const frontImpactX = isDesktop ? "-36vw" : "-18.6vw";
    const backTargetX = isDesktop ? "-16.5vw" : "16vw";
    const backImpactX = isDesktop ? "-19vw" : "18.4vw";

    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingDetailRef.current = false;
      },
    });

    const sideDresses = dressRefs.current.filter((_, idx) => idx !== lockedIdx);
    tl.to(
      sideDresses,
      {
        opacity: 0,
        scale: 0.72,
        duration: 0.36,
        ease: "power2.inOut",
      },
      0
    );

    tl.to(
      [ctaWrapRef.current, topRightCopyRef.current, bottomMetaRef.current],
      {
        opacity: 0,
        y: 10,
        duration: 0.32,
        ease: "power2.in",
        pointerEvents: "none",
      },
      0
    );

    const centerClone = dressRefs.current[lockedIdx];
    if (centerClone) {
      tl.set(centerClone, { opacity: 0 }, 0);
    }

    if (titleInnerRef.current || titleLine1Ref.current || titleLine2Ref.current) {
      tl.to(
        [titleInnerRef.current, titleLine1Ref.current, titleLine2Ref.current].filter(Boolean),
        { x: 0, y: 0, skewX: 0, letterSpacing: "-0.012em", duration: 0.4, ease: "power2.out" },
        0
      );
    }

    if (titleWrapRef.current) {
      tl.to(
        titleWrapRef.current,
        {
          x: isDesktop ? "-15.5vw" : "0vw",
          y: isDesktop ? "2vh" : "-20dvh",
          scale: isDesktop ? 0.68 : 0.42,
          opacity: 0.25,
          duration: 0.72,
          ease: "power3.inOut",
        },
        0
      );
    }

    if (detailStageRef.current && detailFrontWrapRef.current && detailBackWrapRef.current) {
      tl.set(detailStageRef.current, { autoAlpha: 1, pointerEvents: "auto" }, 0);

      // Slow detach -> fast glide -> invisible left elastic bumper hit -> smooth elastic rebound into side slot
      tl.fromTo(
        detailFrontWrapRef.current,
        {
          xPercent: -50,
          yPercent: -50,
          x: "0vw",
          y: isDesktop ? "0vh" : "-2vh",
          scale: isDesktop ? 1 : 0.86,
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          opacity: 1,
          zIndex: 32,
        },
        {
          xPercent: -50,
          yPercent: -50,
          x: frontImpactX,
          y: isDesktop ? "2vh" : "-20dvh",
          scale: isDesktop ? 1.14 : 0.495,
          scaleX: 0.96,
          scaleY: 1.03,
          skewX: -3.2,
          opacity: 1,
          zIndex: 32,
          duration: 0.4,
          ease: "power2.in",
        },
        0
      ).to(
        detailFrontWrapRef.current,
        {
          x: frontTargetX,
          scale: isDesktop ? 1.12 : 0.48,
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          duration: 0.76,
          ease: "power3.out",
        },
        0.4
      );

      tl.fromTo(
        detailBackWrapRef.current,
        {
          xPercent: -50,
          yPercent: -50,
          x: isDesktop ? "-6vw" : "3vw",
          y: isDesktop ? "2vh" : "-19.5dvh",
          scale: isDesktop ? 0.85 : 0.39,
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          opacity: 0,
          zIndex: 22,
        },
        {
          xPercent: -50,
          yPercent: -50,
          x: backImpactX,
          y: isDesktop ? "2vh" : "-19.5dvh",
          scale: isDesktop ? 0.975 : 0.44,
          skewX: isDesktop ? -2.2 : 2.2,
          opacity: 0.96,
          zIndex: 22,
          duration: 0.4,
          ease: "power2.in",
        },
        0.08
      ).to(
        detailBackWrapRef.current,
        {
          x: backTargetX,
          scale: isDesktop ? 0.96 : 0.43,
          skewX: 0,
          duration: 0.72,
          ease: "power3.out",
        },
        0.48
      );
    }

    if (detailBackHintRef.current || detailSwapPillRef.current) {
      tl.fromTo(
        [detailBackHintRef.current, detailSwapPillRef.current].filter(Boolean),
        { y: -10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.44, ease: "back.out(1.4)" },
        0.22
      );
    }

    if (panelRef.current) {
      tl.fromTo(
        panelRef.current,
        {
          xPercent: isDesktop ? 100 : 0,
          yPercent: isDesktop ? 0 : 100,
          autoAlpha: 1,
        },
        {
          xPercent: 0,
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: "back.out(1.06)",
        },
        0.06
      );
    }

    const panelItems = panelStaggerRefs.current.filter(Boolean);
    if (panelItems.length > 0) {
      tl.fromTo(
        panelItems,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.035,
          ease: "power2.out",
        },
        0.22
      );
    }
  }, [setIsHeroDetailOpen]);

  // Swap Front & Back Views smoothly (4.jpg <-> 5.jpg!)
  const toggleFrontBackPose = useCallback((forcePose?: "front" | "back") => {
    if (!isDetailOpenRef.current || !detailFrontWrapRef.current || !detailBackWrapRef.current) return;
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
    const frontPrimaryX = isDesktop ? "-32.5vw" : "-16vw";
    const backTuckedX = isDesktop ? "-16.5vw" : "16vw";

    setActivePose((prev) => {
      const next = forcePose ?? (prev === "front" ? "back" : "front");
      if (next === prev) return prev;

      const primaryEl = next === "back" ? detailBackWrapRef.current! : detailFrontWrapRef.current!;
      const tuckedEl = next === "back" ? detailFrontWrapRef.current! : detailBackWrapRef.current!;

      detailFrontTlRef.current?.kill();
      detailBackTlRef.current?.kill();

      const primaryImpactX = isDesktop ? "-35.5vw" : "-18.4vw";
      const tuckedImpactX = isDesktop ? "-14vw" : "18.2vw";

      const pTl = gsap.timeline();
      detailFrontTlRef.current = pTl;
      pTl
        .to(primaryEl, {
          xPercent: -50,
          yPercent: -50,
          x: primaryImpactX,
          y: isDesktop ? "2vh" : "-20dvh",
          scale: isDesktop ? 1.14 : 0.495,
          scaleX: 0.96,
          scaleY: 1.03,
          skewX: -3,
          rotation: next === "back" ? -2 : 2,
          opacity: 1,
          zIndex: 32,
          duration: 0.36,
          ease: "power2.in",
          overwrite: "auto",
        })
        .to(primaryEl, {
          x: frontPrimaryX,
          scale: isDesktop ? 1.12 : 0.48,
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          rotation: 0,
          duration: 0.72,
          ease: "power3.out",
        });

      const tTl = gsap.timeline();
      detailBackTlRef.current = tTl;
      tTl
        .to(tuckedEl, {
          xPercent: -50,
          yPercent: -50,
          x: tuckedImpactX,
          y: isDesktop ? "2vh" : "-19.5dvh",
          scale: isDesktop ? 0.975 : 0.44,
          skewX: 2.5,
          opacity: 0.95,
          zIndex: 22,
          duration: 0.36,
          ease: "power2.in",
          overwrite: "auto",
        })
        .to(tuckedEl, {
          x: backTuckedX,
          scale: isDesktop ? 0.96 : 0.43,
          skewX: 0,
          duration: 0.68,
          ease: "power3.out",
        });

      return next;
    });
  }, []);

  // Return smoothly from Split View back to Centered Hero
  const closeDetailPanel = useCallback(() => {
    if (!isDetailOpenRef.current || isAnimatingDetailRef.current) return;
    isAnimatingDetailRef.current = true;
    setShowSizeGuide(false);
    setSelectedViewIdx(0);

    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
    const tl = gsap.timeline({
      onComplete: () => {
        isDetailOpenRef.current = false;
        isAnimatingDetailRef.current = false;
        setIsDetailOpen(false);
        setIsHeroDetailOpen(false);
        setActivePose("front");
        document.body.style.overflow = "";
        if (detailStageRef.current) {
          gsap.set(detailStageRef.current, { autoAlpha: 0, pointerEvents: "none" });
        }
        positionCarousel(activeIndexRef.current, activeIndexRef.current, true);
      },
    });

    if (panelRef.current) {
      tl.to(
        panelRef.current,
        {
          xPercent: isDesktop ? 102 : 0,
          yPercent: isDesktop ? 0 : 102,
          duration: 0.52,
          ease: "power3.inOut",
        },
        0
      );
    }

    if (detailBackWrapRef.current) {
      tl.to(
        detailBackWrapRef.current,
        {
          xPercent: -50,
          yPercent: -50,
          x: "-8vw",
          scale: 0.85,
          opacity: 0,
          duration: 0.4,
          ease: "power2.in",
        },
        0
      );
    }

    if (detailBackHintRef.current || detailSwapPillRef.current) {
      tl.to(
        [detailBackHintRef.current, detailSwapPillRef.current].filter(Boolean),
        {
          opacity: 0,
          y: 10,
          duration: 0.3,
          ease: "power2.in",
        },
        0
      );
    }

    if (detailFrontWrapRef.current) {
      detailFrontTlRef.current?.kill();
      detailBackTlRef.current?.kill();
      const centerImpactX = isDesktop ? "4.0vw" : "3.0vw";
      tl.to(
        detailFrontWrapRef.current,
        {
          xPercent: -50,
          yPercent: -50,
          x: centerImpactX,
          y: isDesktop ? "0vh" : "-2vh",
          scale: isDesktop ? 1.025 : 0.88,
          scaleX: 0.96,
          scaleY: 1.03,
          skewX: 3.2,
          opacity: 1,
          zIndex: 32,
          duration: 0.4,
          ease: "power2.in",
        },
        0.04
      ).to(
        detailFrontWrapRef.current,
        {
          x: "0vw",
          scale: isDesktop ? 1 : 0.86,
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          duration: 0.74,
          ease: "power3.out",
        },
        0.44
      );
    }

    if (titleInnerRef.current || titleLine1Ref.current || titleLine2Ref.current) {
      tl.to(
        [titleInnerRef.current, titleLine1Ref.current, titleLine2Ref.current].filter(Boolean),
        { x: 0, y: 0, skewX: 0, duration: 0.4, ease: "power2.out" },
        0
      );
    }

    if (titleWrapRef.current) {
      tl.to(
        titleWrapRef.current,
        {
          x: "0vw",
          y: "0vh",
          scale: 1,
          opacity: 1,
          duration: 0.78,
          ease: "power3.out",
        },
        0.04
      );
    }

    const idx = activeIndexRef.current;
    DRESSES.forEach((_, i) => {
      const el = dressRefs.current[i];
      if (!el || i === idx) return;
      const rel = getRelativeOffset(i, idx, DRESSES.length);
      if (Math.abs(rel) <= 2) {
        const isMob = !isDesktop && window.innerWidth < 768;
        const targetOpacity =
          Math.abs(rel) === 1 ? (isMob ? 0.68 : 0.9) : isMob ? 0 : 0.72;
        const targetScale =
          Math.abs(rel) === 1 ? (isMob ? 0.48 : 0.62) : isMob ? 0.34 : 0.4;
        tl.to(
          el,
          {
            opacity: targetOpacity,
            scale: targetScale,
            duration: 0.58,
            ease: "back.out(1.9)",
          },
          0.2
        );
      }
    });

    tl.to(
      [ctaWrapRef.current, topRightCopyRef.current, bottomMetaRef.current],
      {
        opacity: 1,
        y: 0,
        duration: 0.42,
        ease: "power2.out",
        pointerEvents: "auto",
      },
      0.24
    );
  }, [positionCarousel, setIsHeroDetailOpen]);

  // Listen to Inspect Piece requests from Collection / Craft / Navbar Index
  useEffect(() => {
    if (!inspectedRequest) return;
    const { dressIndex } = inspectedRequest;
    window.scrollTo({ top: 0, behavior: "auto" });
    prevIndexRef.current = activeIndexRef.current;
    activeIndexRef.current = dressIndex;
    setActiveIndex(dressIndex);
    setActiveHeroIndex(dressIndex);
    positionCarousel(dressIndex, prevIndexRef.current, true);
    animateThemeAndTitle(DRESSES[dressIndex], 1, true);

    const timer = window.setTimeout(() => {
      openDetailPanel();
      clearInspectRequest();
    }, 45);
    return () => window.clearTimeout(timer);
  }, [inspectedRequest, clearInspectRequest, positionCarousel, animateThemeAndTitle, openDetailPanel, setActiveHeroIndex]);

  // Listen to Jump requests from Navbar Index Curtain
  useEffect(() => {
    if (!jumpRequest) return;
    const targetIdx = jumpRequest.dressIndex;
    clearJumpRequest();
    goToDress(targetIdx);
  }, [jumpRequest, clearJumpRequest, goToDress]);

  // Zero-flicker Magnetic Wheel Listener on Hero
  useEffect(() => {
    const onScroll = () => {
      const currY = window.scrollY;
      if (prevScrollYRef.current > 16 && currY <= 12) {
        reachedTopUntilRef.current = performance.now() + 450;
      }
      prevScrollYRef.current = currY;
    };

    const onWheel = (e: WheelEvent) => {
      if (isDetailOpenRef.current || isBagOpenRef.current) return;
      if (window.scrollY > 12) return;

      const dy = e.deltaY;
      if (Math.abs(dy) < 5) return;

      const now = performance.now();
      const curr = activeIndexRef.current;

      if (dy > 0) {
        if (curr < DRESSES.length - 1) {
          e.preventDefault();
          if (now < wheelCooldownUntilRef.current) return;
          wheelCooldownUntilRef.current = now + 440;
          const next = curr + 1;
          if (next === DRESSES.length - 1) {
            reachedEndUntilRef.current = now + 680;
          }
          applyActiveIndex(next);
        } else if (now < reachedEndUntilRef.current) {
          e.preventDefault();
        }
      } else {
        if (curr > 0) {
          e.preventDefault();
          if (now < wheelCooldownUntilRef.current || now < reachedTopUntilRef.current) return;
          wheelCooldownUntilRef.current = now + 440;
          applyActiveIndex(curr - 1);
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
    };
  }, [applyActiveIndex]);

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDetailOpenRef.current) {
        closeDetailPanel();
        return;
      }
      if (isDetailOpenRef.current || isBagOpenRef.current) return;
      if (e.key === "ArrowRight" || (e.key === "ArrowDown" && window.scrollY <= 12)) {
        if (e.key === "ArrowDown" && activeIndexRef.current === DRESSES.length - 1) return;
        if (e.key === "ArrowDown") e.preventDefault();
        applyActiveIndex(Math.min(DRESSES.length - 1, activeIndexRef.current + 1));
      } else if (e.key === "ArrowLeft" || (e.key === "ArrowUp" && window.scrollY <= 12)) {
        if (e.key === "ArrowUp" && activeIndexRef.current === 0) return;
        if (e.key === "ArrowUp") e.preventDefault();
        applyActiveIndex(Math.max(0, activeIndexRef.current - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeDetailPanel, applyActiveIndex]);

  useEffect(() => {
    registerCartTarget("detail", detailCartTargetRef.current);
    return () => registerCartTarget("detail", null);
  }, [registerCartTarget]);

  useEffect(() => {
    if (bagPulseTick === 0 || !detailCartTargetRef.current) return;
    gsap.fromTo(
      detailCartTargetRef.current,
      { scale: 1 },
      {
        scale: 1.24,
        duration: 0.24,
        yoyo: true,
        repeat: 1,
        ease: "power3.out",
      }
    );
    if (detailCartHaloRef.current) {
      gsap.fromTo(
        detailCartHaloRef.current,
        { scale: 0.65, opacity: 0.9 },
        { scale: 2.1, opacity: 0, duration: 0.65, ease: "power2.out" }
      );
    }
  }, [bagPulseTick]);

  const handleSelectDetailThumb = useCallback(
    (thumbIdx: number) => {
      setSelectedViewIdx(thumbIdx);
      if (activePose !== "front") {
        toggleFrontBackPose("front");
      } else if (detailFrontWrapRef.current) {
        const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
        detailFrontTlRef.current?.kill();
        const tTl = gsap.timeline();
        detailFrontTlRef.current = tTl;
        tTl
          .fromTo(
            detailFrontWrapRef.current,
            {
              opacity: 0.55,
              scale: isDesktop ? 0.94 : 0.4,
              y: isDesktop ? "6vh" : "-15dvh",
              skewX: -3,
            },
            {
              opacity: 1,
              scale: isDesktop ? 1.14 : 0.495,
              y: isDesktop ? "0.4vh" : "-21.5dvh",
              skewX: 1.4,
              duration: 0.28,
              ease: "power2.in",
            }
          )
          .to(detailFrontWrapRef.current, {
            scale: isDesktop ? 1.12 : 0.48,
            y: isDesktop ? "2vh" : "-20dvh",
            skewX: 0,
            duration: 0.62,
            ease: "power3.out",
          });
      }
    },
    [activePose, toggleFrontBackPose]
  );

  // Subtle interactive kinetic parallax as cursor moves across hero (targets inner wrapper cleanly)
  const handleHeroMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    if (isDetailOpenRef.current || !titleInnerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(titleInnerRef.current, {
      x: nx * 24,
      y: ny * 12,
      skewX: nx * -4.5,
      duration: 0.75,
      ease: "power2.out",
      overwrite: "auto",
    });
  }, []);

  const handleHeroMouseLeave = useCallback(() => {
    if (!titleInnerRef.current) return;
    gsap.to(titleInnerRef.current, {
      x: 0,
      y: 0,
      skewX: 0,
      duration: 0.8,
      ease: "power3.out",
      overwrite: "auto",
    });
  }, []);

  // Couture Silk Veil Crossfade + Staggered Single-Bounce Baseline Reveal
  useGSAP(
    () => {
      if (!titleInnerRef.current) return;
      const chars1 = titleInnerRef.current.querySelectorAll(".editorial-char-1");
      const chars2 = titleInnerRef.current.querySelectorAll(".editorial-char-2");
      const dir = lastDirectionRef.current;

      titleTransitionTlRef.current?.kill();

      if (isInitialMountRef.current) {
        isInitialMountRef.current = false;
        prevRenderedIdxRef.current = activeIndex;
        return;
      }

      const prevIdx = prevRenderedIdxRef.current;
      const prevDress = DRESSES[prevIdx];
      prevRenderedIdxRef.current = activeIndex;

      const tl = gsap.timeline();
      titleTransitionTlRef.current = tl;

      // Outgoing title drifts away smoothly behind a sheer directional silk wipe (zero abrupt pop)
      if (
        prevIdx !== activeIndex &&
        outgoingTitleRef.current &&
        outgoingLine1Ref.current &&
        outgoingLine2Ref.current
      ) {
        outgoingLine1Ref.current.textContent = prevDress.shortLine1;
        outgoingLine2Ref.current.textContent = prevDress.shortLine2;
        gsap.set(outgoingTitleRef.current, {
          autoAlpha: 1,
          opacity: 0.85,
          color: prevDress.accentColor,
          x: "0vw",
          y: 0,
          skewX: 0,
          letterSpacing: "-0.012em",
        });
        tl.to(
          outgoingTitleRef.current,
          {
            x: dir >= 0 ? "-4.5vw" : "4.5vw",
            y: -12,
            letterSpacing: "0.032em",
            skewX: dir >= 0 ? -2.5 : 2.5,
            opacity: 0,
            duration: 0.52,
            ease: "power2.inOut",
            onComplete: () => {
              if (outgoingTitleRef.current) {
                gsap.set(outgoingTitleRef.current, { autoAlpha: 0 });
              }
            },
          },
          0
        );
      }

      // Incoming characters glide smoothly upward through silk opacity & cushion once softly to rest
      tl.fromTo(
        chars1,
        {
          y: 26,
          opacity: 0,
          skewX: dir >= 0 ? -3 : 3,
          scaleY: 0.96,
        },
        {
          y: -5,
          opacity: 1,
          skewX: dir >= 0 ? 1 : -1,
          scaleY: 1.01,
          duration: 0.38,
          stagger: { each: 0.018, from: dir >= 0 ? "start" : "end" },
          ease: "power2.in",
          overwrite: "auto",
        },
        0.08
      ).to(
        chars1,
        {
          y: 0,
          skewX: 0,
          scaleY: 1,
          duration: 0.64,
          stagger: { each: 0.018, from: dir >= 0 ? "start" : "end" },
          ease: "power3.out",
          overwrite: false,
        },
        0.46
      );

      tl.fromTo(
        chars2,
        {
          y: 26,
          opacity: 0,
          skewX: dir >= 0 ? 3 : -3,
          scaleY: 0.96,
        },
        {
          y: -5,
          opacity: 1,
          skewX: dir >= 0 ? -1 : 1,
          scaleY: 1.01,
          duration: 0.38,
          stagger: { each: 0.018, from: dir >= 0 ? "end" : "start" },
          ease: "power2.in",
          overwrite: "auto",
        },
        0.14
      ).to(
        chars2,
        {
          y: 0,
          skewX: 0,
          scaleY: 1,
          duration: 0.64,
          stagger: { each: 0.018, from: dir >= 0 ? "end" : "start" },
          ease: "power3.out",
          overwrite: false,
        },
        0.52
      );
    },
    { scope: wrapperRef, dependencies: [activeIndex] }
  );

  // Initial Hero Mount: Anchor Geometry & Stage Hidden Behind Silk Curtain Until Reveal Signal
  useGSAP(
    () => {
      positionCarousel(0, 0, true);
      animateThemeAndTitle(DRESSES[0], 1, true);

      if (detailStageRef.current) {
        gsap.set(detailStageRef.current, { autoAlpha: 0, pointerEvents: "none" });
      }
      if (panelRef.current) {
        gsap.set(panelRef.current, { xPercent: 105, autoAlpha: 0 });
      }

      // Prepare Hero elements cleanly hidden behind initial site opening curtain (skip if returning mid-page)
      const shouldStaggerAfterIntro =
        typeof window !== "undefined" &&
        window.scrollY <= 24 &&
        !hasHeroEnteredRef.current;

      if (shouldStaggerAfterIntro && introPhase === "curtain") {
        const titleChars = titleInnerRef.current?.querySelectorAll(
          ".editorial-char-1, .editorial-char-2"
        );
        const visibleModels = dressRefs.current.filter(Boolean);
        gsap.set(heroGlowRef.current, { opacity: 0, scale: 0.9 });
        if (visibleModels.length > 0) gsap.set(visibleModels, { opacity: 0 });
        if (titleChars && titleChars.length > 0) {
          gsap.set(titleChars, { opacity: 0, y: 20 });
        }
        gsap.set(
          [
            topLeftCopyRef.current,
            topRightCopyRef.current,
            ctaWrapRef.current,
            bottomMetaRef.current,
            mobileSwipeRef.current,
          ].filter(Boolean),
          { opacity: 0, y: 14 }
        );
      }

      const onResize = () => {
        if (!isDetailOpenRef.current) {
          positionCarousel(activeIndexRef.current, activeIndexRef.current, true);
        }
      };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    },
    { scope: wrapperRef }
  );

  // Staggered One-by-One Hero Fade-In Triggered Synced With Opening Drapes Parting
  useGSAP(
    () => {
      if (introPhase === "curtain" || hasHeroEnteredRef.current) return;
      hasHeroEnteredRef.current = true;

      // If visitor already scrolled past the hero before reveal triggered, snap clean immediately
      if (typeof window !== "undefined" && window.scrollY > 40) {
        const titleChars = titleInnerRef.current?.querySelectorAll(
          ".editorial-char-1, .editorial-char-2"
        );
        gsap.set(
          [
            heroGlowRef.current,
            topLeftCopyRef.current,
            topRightCopyRef.current,
            ctaWrapRef.current,
            bottomMetaRef.current,
            mobileSwipeRef.current,
          ].filter(Boolean),
          { opacity: 1, y: 0, scale: 1 }
        );
        if (titleChars) gsap.set(titleChars, { opacity: 1, y: 0 });
        positionCarousel(activeIndexRef.current, activeIndexRef.current, true);
        return;
      }

      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const total = DRESSES.length;
      const centerModel = dressRefs.current[0];
      const innerFlanks = [1, total - 1].map((idx) => dressRefs.current[idx]).filter(Boolean);
      const outerFlanks = [2, total - 2].map((idx) => dressRefs.current[idx]).filter(Boolean);
      const titleChars = titleInnerRef.current?.querySelectorAll(
        ".editorial-char-1, .editorial-char-2"
      );

      heroIntroTlRef.current?.kill();
      const tl = gsap.timeline();
      heroIntroTlRef.current = tl;

      // 1. Soft studio glow + Center featured silhouette rising gently into place
      tl.fromTo(
        heroGlowRef.current,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.56, ease: "power2.out" },
        0
      );

      if (centerModel) {
        tl.fromTo(
          centerModel,
          { opacity: 0, y: isMobile ? "-0.5vh" : "2.4vh", scale: isMobile ? 0.89 : 0.95 },
          {
            opacity: 1,
            y: isMobile ? "-3vh" : "0vh",
            scale: isMobile ? 0.94 : 1,
            duration: 0.56,
            ease: "power3.out",
          },
          0.04
        );
      }

      // 2. Monumental backdrop display typography cascades character-by-character
      if (titleChars && titleChars.length > 0) {
        tl.fromTo(
          titleChars,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.011,
            ease: "power3.out",
          },
          0.2
        );
      }

      // 3. Inner runway flanks -> 4. Outer runway flanks (one-by-one depth waves)
      if (!isMobile && innerFlanks.length > 0) {
        tl.fromTo(
          innerFlanks,
          { opacity: 0, scale: 0.58 },
          { opacity: 0.9, scale: 0.62, duration: 0.48, stagger: 0.1, ease: "power3.out" },
          0.42
        );
      }
      if (!isMobile && outerFlanks.length > 0) {
        tl.fromTo(
          outerFlanks,
          { opacity: 0, scale: 0.36 },
          { opacity: 0.72, scale: 0.4, duration: 0.46, stagger: 0.1, ease: "power3.out" },
          0.62
        );
      }

      // 5. Top-left editorial description -> 6. Top-right 50% privilege copy
      if (topLeftCopyRef.current) {
        tl.fromTo(
          topLeftCopyRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.44, ease: "power3.out" },
          0.78
        );
      }
      if (topRightCopyRef.current) {
        tl.fromTo(
          topRightCopyRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.44, ease: "power3.out" },
          0.94
        );
      }

      // 7. Bottom "get now" pill CTA -> 8. Bottom runway stepper / swipe cue
      if (ctaWrapRef.current) {
        tl.fromTo(
          ctaWrapRef.current,
          { opacity: 0, y: 14, scale: 0.93 },
          { opacity: 1, y: 0, scale: 1, duration: 0.44, ease: "back.out(1.4)" },
          1.1
        );
      }
      const bottomCueTargets = [bottomMetaRef.current, mobileSwipeRef.current].filter(Boolean);
      if (bottomCueTargets.length > 0) {
        tl.fromTo(
          bottomCueTargets,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" },
          1.26
        );
      }
    },
    { scope: wrapperRef, dependencies: [introPhase] }
  );

  // Touch horizontal & vertical magnetic swipe in Hero
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || isDetailOpenRef.current) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 36) {
      applyActiveIndex(activeIndexRef.current + (dx < 0 ? 1 : -1));
    } else if (Math.abs(dy) > 42 && window.scrollY <= 12) {
      if (dy < 0 && activeIndexRef.current < DRESSES.length - 1) {
        applyActiveIndex(activeIndexRef.current + 1);
      } else if (dy > 0 && activeIndexRef.current > 0) {
        applyActiveIndex(activeIndexRef.current - 1);
      }
    }
  };

  const handleAddToBag = () => {
    addToCart(activeDress.id, selectedSize, quantity);
    const sourceEl =
      activePose === "back" ? detailBackWrapRef.current : detailFrontWrapRef.current;
    triggerBagFlight(activeDress, sourceEl, "detail");
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2400);
  };

  return (
    <div ref={wrapperRef} id="showcase" className="relative w-full">
      <section
        ref={heroRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative z-10 w-full h-dvh min-h-[680px] overflow-hidden select-none"
        style={{ backgroundColor: DRESSES[0].heroBg }}
      >
        <div ref={heroGlowRef} className="pointer-events-none absolute inset-0" />

        <div className="paper-grain pointer-events-none absolute inset-0 z-[6] opacity-75" />

        {/* Top-left editorial dress description (desktop only) */}
        <div
          ref={topLeftCopyRef}
          className="
            hidden md:block absolute top-[104px] left-10 z-35
            max-w-[390px] text-left pointer-events-none
          "
        >
          {!isDetailOpen && (
            <p className="font-editorial text-[23px] leading-[1.1] font-medium tracking-[-0.02em]">
              {activeDress.heroCaption}
            </p>
          )}
        </div>

        {/* Top-right promotional note on desktop */}
        <div
          ref={topRightCopyRef}
          className="hidden md:block absolute top-[104px] right-10 z-35 text-right pointer-events-none"
        >
          <p className="font-editorial text-[23px] leading-[1.08] font-medium tracking-[-0.02em]">
            50% off on first purchase
          </p>
        </div>

        {/* Monumental Oversized Silk-Veil Reveal Background Typography */}
        <div
          ref={titleWrapRef}
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-3"
        >
          {/* Outgoing sheer silk title layer during swap */}
          <div
            ref={outgoingTitleRef}
            aria-hidden="true"
            style={{
              fontSize: "clamp(4.4rem, 14.5vw, 14.8rem)",
              textShadow: "0 20px 42px rgba(0, 0, 0, 0.085)",
              opacity: 0,
              visibility: "hidden",
            }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center font-display-hero text-center uppercase tracking-[-0.012em] leading-[0.84] will-change-transform"
          >
            <span ref={outgoingLine1Ref} className="block whitespace-nowrap" />
            <span ref={outgoingLine2Ref} className="block whitespace-nowrap" />
          </div>

          <div
            ref={titleInnerRef}
            className="font-display-hero text-center uppercase tracking-[-0.012em] leading-[0.84] will-change-transform"
            style={{
              fontSize: "clamp(4.4rem, 14.5vw, 14.8rem)",
              textShadow: "0 20px 42px rgba(0, 0, 0, 0.085)",
            }}
          >
            <span ref={titleLine1Ref} className="block whitespace-nowrap will-change-transform">
              {activeDress.shortLine1.split("").map((ch, idx) => (
                <span
                  key={`l1-${activeDress.id}-${idx}`}
                  className="editorial-char-1 inline-block will-change-transform"
                >
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </span>
            <span ref={titleLine2Ref} className="block whitespace-nowrap will-change-transform">
              {activeDress.shortLine2.split("").map((ch, idx) => (
                <span
                  key={`l2-${activeDress.id}-${idx}`}
                  className="editorial-char-2 inline-block will-change-transform"
                >
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </span>
          </div>
        </div>

        {/* Horizontally Centered Perspective Carousel Stage (Magnetic Pure Side Glide) */}
        <div ref={carouselStageRef} className="absolute inset-0 z-20 pointer-events-none">
          {DRESSES.map((dress, i) => {
            const rel = getRelativeOffset(i, activeIndex, DRESSES.length);
            const absRel = Math.abs(rel);
            const isCenter = rel === 0;
            const isVisibleSide = absRel === 1 || absRel === 2;
            const depthBlurClass =
              absRel === 0
                ? "blur-none"
                : absRel === 1
                  ? "blur-[1.2px]"
                  : "blur-[2.8px]";

            return (
              <button
                key={dress.id}
                ref={(el) => {
                  dressRefs.current[i] = el;
                }}
                type="button"
                aria-label={
                  isCenter
                    ? `Inspect ${dress.fullName}`
                    : `Switch showcase to ${dress.fullName}`
                }
                onClick={() => {
                  if (isDetailOpenRef.current) return;
                  if (isCenter) {
                    openDetailPanel();
                  } else {
                    goToDress(i);
                  }
                }}
                className={`
                  group absolute top-[48%] left-1/2
                  h-[68dvh] md:h-[75dvh] max-h-[735px] min-h-[380px] aspect-[1530/2720]
                  origin-center will-change-transform focus:outline-none
                  ${isCenter ? "pointer-events-auto cursor-pointer" : isVisibleSide ? "pointer-events-none md:pointer-events-auto md:cursor-pointer" : "pointer-events-none"}
                `}
              >
                {/* Grounded studio shadow anchored directly below each model */}
                <div
                  className={`
                    pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2
                    w-[58%] h-4 rounded-full bg-black/22 blur-md transition-opacity duration-500
                    ${isCenter ? "opacity-100" : "opacity-55"}
                  `}
                />
                <img
                  src={dress.images.front}
                  alt={dress.fullName}
                  draggable={false}
                  className={`
                    relative z-10 w-full h-full object-contain object-center
                    drop-shadow-[10px_18px_20px_rgba(0,0,0,0.18)]
                    transition-[transform,filter] duration-500 ease-out
                    ${depthBlurClass}
                    ${isCenter ? "group-hover:scale-[1.022]" : "group-hover:scale-[1.04]"}
                  `}
                />
                {isCenter && !isDetailOpen && (
                  <span
                    className="
                      pointer-events-none opacity-0 group-hover:opacity-100
                      transition-all duration-300 group-hover:translate-y-0 translate-y-1
                      absolute top-[22%] left-1/2 -translate-x-1/2 z-20
                      px-3.5 py-1.5 rounded-full bg-black/80 text-white text-[10px]
                      uppercase tracking-[0.2em] backdrop-blur-md whitespace-nowrap shadow-lg
                    "
                  >
                    Inspect Piece
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Center "get now" Editorial Pill CTA */}
        <div
          ref={ctaWrapRef}
          className="absolute bottom-14 md:bottom-7 left-1/2 -translate-x-1/2 z-40 rounded-full shadow-[0_14px_30px_rgba(0,0,0,0.2)]"
          style={{ backgroundColor: DRESSES[0].accentColor }}
        >
          <button
            type="button"
            onClick={openDetailPanel}
            className="
              font-editorial font-semibold lowercase
              px-10 py-2 md:px-11 md:py-2.5 rounded-full text-white text-[18px] md:text-[21px]
              tracking-[0.02em] leading-none cursor-pointer
              transition-transform duration-300 hover:scale-[1.05] active:scale-[0.97]
            "
          >
            get now
          </button>
        </div>

        {/* Minimal Mobile Swipe Gesture Cue */}
        {!isDetailOpen && (
          <div
            ref={mobileSwipeRef}
            className="md:hidden pointer-events-none absolute bottom-5 inset-x-0 z-35 flex items-center justify-center"
          >
            <span
              className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] opacity-75"
              style={{ color: activeDress.accentColor }}
            >
              <ChevronLeft className="w-3 h-3" />
              <span>Swipe to explore · {String(activeIndex + 1).padStart(2, "0")}/{DRESSES.length}</span>
              <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        )}

        {/* Clean Bottom Runway Stepper & Scroll Cue (Desktop / Tablet only) */}
        <div
          ref={bottomMetaRef}
          className="hidden md:flex absolute inset-x-5 md:inset-x-10 bottom-4 md:bottom-7 z-35 items-center justify-between pointer-events-none"
        >
          <div className="pointer-events-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => goToDress(activeIndex - 1)}
              aria-label="Previous dress"
              className="w-8 h-8 rounded-full border border-black/15 bg-white/65 backdrop-blur-sm flex items-center justify-center text-[#1A1817] hover:bg-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="hidden sm:flex items-center gap-1.5">
              {DRESSES.map((d, idx) => (
                <button
                  key={d.id}
                  type="button"
                  aria-label={`View ${d.fullName}`}
                  onClick={() => goToDress(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIndex ? "w-6" : "w-1.5 bg-black/20 hover:bg-black/45"
                  }`}
                  style={idx === activeIndex ? { backgroundColor: activeDress.accentColor } : undefined}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => goToDress(activeIndex + 1)}
              aria-label="Next dress"
              className="w-8 h-8 rounded-full border border-black/15 bg-white/65 backdrop-blur-sm flex items-center justify-center text-[#1A1817] hover:bg-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="ml-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#1A1817]/65">
              {String(activeIndex + 1).padStart(2, "0")} / {String(DRESSES.length).padStart(2, "0")}
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-4">
            <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#1A1817]/65">
              <span>
                {activeIndex === DRESSES.length - 1 ? "Scroll to Collection" : "Scroll to swap"}
              </span>
              <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
            </span>
            <a
              href="#collection"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#1A1817]/85 hover:text-[#1A1817] underline underline-offset-4"
            >
              All 10 Suits
            </a>
          </div>
        </div>

        {/* ================================================================
            SPLIT DETAIL STAGE (Matching 4.jpg, 5.jpg, 6.jpg Proportions)
            ================================================================ */}
        <div
          ref={detailStageRef}
          className="absolute inset-0 z-45 pointer-events-none"
          aria-hidden={!isDetailOpen}
        >
          <button
            ref={detailBackHintRef}
            type="button"
            onClick={closeDetailPanel}
            className="
              absolute top-3 left-3 md:top-7 md:left-9 z-50
              inline-flex items-center gap-1.5 md:gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full
              bg-white/80 hover:bg-white text-[#1A1817] text-[10px] md:text-[11px] font-semibold
              uppercase tracking-[0.14em] md:tracking-[0.16em] backdrop-blur-md border border-black/10
              shadow-sm transition-all cursor-pointer
            "
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Showcase</span>
            <span className="sm:hidden">Back</span>
          </button>

          <div
            ref={detailSwapPillRef}
            className="absolute top-3 right-3 lg:top-7 lg:right-[47.5%] z-50 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() => toggleFrontBackPose()}
              className="
                inline-flex items-center gap-1.5 px-3 py-1.5 md:px-3.5 md:py-2 rounded-full
                bg-white/80 hover:bg-white text-[#1A1817] text-[10px] font-semibold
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

          <div
            ref={detailFrontWrapRef}
            onClick={() => toggleFrontBackPose()}
            role="button"
            tabIndex={isDetailOpen ? 0 : -1}
            aria-label="Click to swap between front and back dress view"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") toggleFrontBackPose();
            }}
            className="
              group absolute top-[48%] left-1/2
              h-[68dvh] md:h-[75dvh] max-h-[735px] aspect-[1530/2720]
              origin-center cursor-pointer will-change-transform flex items-center justify-center
            "
          >
            {selectedViewIdx < 2 ? (
              <>
                <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[56%] h-4 rounded-full bg-black/22 blur-md" />
                <img
                  src={primaryDetailImage}
                  alt={`${activeDress.fullName} front view`}
                  draggable={false}
                  className="relative z-10 w-full h-full object-contain object-center drop-shadow-[14px_24px_26px_rgba(0,0,0,0.2)] transition-transform duration-500 group-hover:scale-[1.015]"
                />
              </>
            ) : (
              <div className="relative w-[92%] h-[76%] rounded-[28px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.2)] border-4 border-white/85 bg-[#FAF9F6]">
                <img
                  src={primaryDetailImage}
                  alt={`${activeDress.fullName} craft detail`}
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
            ref={detailBackWrapRef}
            onClick={() => toggleFrontBackPose()}
            role="button"
            tabIndex={isDetailOpen ? 0 : -1}
            aria-label="Click to bring back view forward"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") toggleFrontBackPose();
            }}
            className="
              group absolute top-[48%] left-1/2
              h-[68dvh] md:h-[75dvh] max-h-[735px] aspect-[1530/2720]
              origin-center cursor-pointer will-change-transform
            "
          >
            <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[52%] h-3.5 rounded-full bg-black/18 blur-md" />
            <img
              src={activeDress.images.back}
              alt={`${activeDress.fullName} back view`}
              draggable={false}
              className="relative z-10 w-full h-full object-contain object-center drop-shadow-[10px_18px_22px_rgba(0,0,0,0.16)] transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </div>

          {/* ================================================================
              RIGHT DETAILS PANEL
              ================================================================ */}
          <aside
            ref={panelRef}
            className="
              panel-scroll pointer-events-auto
              absolute bottom-0 right-0 lg:top-0 lg:bottom-0
              w-full lg:w-[46%] lg:max-w-[660px]
              h-[56dvh] lg:h-full
              bg-[#FAF9F6] border-t lg:border-t-0 lg:border-l border-black/10
              shadow-[-24px_0_60px_rgba(0,0,0,0.08)]
              rounded-t-3xl lg:rounded-none
              overflow-y-auto px-6 py-4 md:px-10 md:py-5
            "
          >
            <div
              ref={(el) => {
                panelStaggerRefs.current[0] = el;
              }}
              className="flex items-center justify-between gap-4 pb-3.5 border-b border-black/8"
            >
              <p className="text-[10px] md:text-[11px] font-medium uppercase tracking-[0.18em] text-[#6C6560]">
                HOME / WOMEN / SUIT SETS / <span className="text-[#1A1817]">NAZARAT</span>
              </p>
              <div className="flex items-center gap-2">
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
                  onClick={closeDetailPanel}
                  aria-label="Close product panel"
                  className="w-8 h-8 rounded-full border border-black/12 flex items-center justify-center text-[#1A1817] hover:bg-black/5 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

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
                      Luxury Ethnic Couture · {activeDress.category}
                    </p>
                  </div>
                </div>
                <span
                  className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
                  style={{ backgroundColor: activeDress.accentColor }}
                >
                  First Order 50%
                </span>
              </div>

              <h1 className="font-editorial text-3xl md:text-[34px] leading-[1.04] font-semibold text-[#1A1817] mt-2">
                {activeDress.fullName}
              </h1>
              <p className="text-xs md:text-sm text-[#57514D] mt-0.5">{activeDress.subtitle}</p>

              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-0.5 text-[#C7932B]">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-xs font-semibold text-[#1A1817]">
                  {activeDress.rating.toFixed(1)}
                </span>
                <span className="text-xs text-[#6C6560]">
                  ({activeDress.reviewsCount} Reviews)
                </span>
              </div>
            </div>

            <div
              ref={(el) => {
                panelStaggerRefs.current[2] = el;
              }}
              className="pt-3 pb-3 border-b border-black/8"
            >
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-2xl md:text-[26px] font-bold tracking-tight text-[#1A1817]">
                  {formatPrice(activeDress.price)}
                </span>
                <span className="text-sm text-[#8A837C] line-through">
                  MRP {formatPrice(activeDress.mrp)}
                </span>
                <span
                  className="text-xs font-bold tracking-[0.08em]"
                  style={{ color: activeDress.accentColor }}
                >
                  ({activeDress.discountPercent}% OFF)
                </span>
              </div>
              <p className="text-[11px] text-[#6C6560] mt-1">
                Inclusive of all taxes · 50% first-purchase atelier privilege unlocks in bag
              </p>
            </div>

            {/* Clean Detail Views */}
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
                  style={{ color: activeDress.accentColor }}
                >
                  {activePose === "front" ? "Swap to Back View" : "Swap to Front View"}
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {[
                  {
                    idx: 0,
                    label: "Front",
                    src: activeDress.images.front,
                    imgClass: "object-contain pt-1",
                  },
                  {
                    idx: 1,
                    label: "Silhouette",
                    src: activeDress.images.angle,
                    imgClass: "object-contain pt-1",
                  },
                  {
                    idx: 2,
                    label: "Craft",
                    src: activeDress.images.detailTop,
                    imgClass: "object-cover object-center scale-110",
                  },
                  {
                    idx: 3,
                    label: "Hem",
                    src: activeDress.images.detailHem,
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
                          ${isActive ? "ring-2 ring-offset-1 border-transparent shadow-sm" : "border-black/10 group-hover:border-black/35"}
                        `}
                        style={
                          isActive
                            ? { ["--tw-ring-color" as string]: activeDress.accentColor }
                            : undefined
                        }
                      >
                        <img
                          src={thumb.src}
                          alt={`${activeDress.fullName} ${thumb.label}`}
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

            {/* Color Swatches */}
            <div
              ref={(el) => {
                panelStaggerRefs.current[4] = el;
              }}
              className="pt-3"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1A1817]">
                  COLOR:{" "}
                  <span className="font-normal text-[#6C6560]">
                    {activeDress.swatchName}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                {SWATCH_IDS.map((swatchId) => {
                  const idx = DRESSES.findIndex((d) => d.id === swatchId);
                  if (idx === -1) return null;
                  const swatchDress = DRESSES[idx];
                  const isCurrent = swatchDress.id === activeDress.id;
                  return (
                    <button
                      key={swatchDress.id}
                      type="button"
                      title={swatchDress.fullName}
                      aria-label={`Switch to ${swatchDress.fullName}`}
                      onClick={() => goToDress(idx)}
                      className={`
                        w-7 h-7 rounded-full border transition-transform cursor-pointer
                        ${isCurrent ? "ring-2 ring-offset-2 ring-[#1A1817] scale-110" : "border-black/15 hover:scale-110"}
                      `}
                      style={{ backgroundColor: swatchDress.swatchHex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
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
                  Size Guide ↗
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
                      className={`
                        py-2 rounded-lg text-xs font-semibold tracking-wider border transition-all cursor-pointer
                        ${
                          active
                            ? "text-white border-transparent shadow-sm"
                            : "bg-white text-[#1A1817] border-black/12 hover:border-black/35"
                        }
                      `}
                      style={active ? { backgroundColor: activeDress.accentColor } : undefined}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] font-medium mt-1.5" style={{ color: activeDress.accentColor }}>
                Only {activeDress.stockLeft[selectedSize]} remaining in size {selectedSize}
              </p>

              {showSizeGuide && (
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
                    <div key={s} className="flex justify-between py-1 border-b border-black/5 last:border-0">
                      <span className="font-semibold">{s}</span>
                      <span>{b}</span>
                      <span>{w}</span>
                      <span>{l}</span>
                    </div>
                  ))}
                </div>
              )}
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
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 flex items-center justify-center text-[#1A1817] hover:bg-black/5 rounded-lg cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="w-8 h-8 flex items-center justify-center text-[#1A1817] hover:bg-black/5 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToBag}
                className="
                  flex-1 h-11 rounded-xl text-white text-xs font-bold uppercase tracking-[0.2em]
                  flex items-center justify-center gap-2 shadow-md
                  transition-all duration-300 hover:brightness-110 active:scale-[0.98] cursor-pointer
                "
                style={{ backgroundColor: addedFeedback ? "#0B5C3C" : "#1A1817" }}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{addedFeedback ? "Added to Bag ✓" : "Add to Bag"}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(activeDress.id)}
                aria-label="Save to wishlist"
                className="
                  w-11 h-11 rounded-xl border border-black/15 bg-white
                  flex items-center justify-center hover:border-black/40 transition-colors cursor-pointer
                "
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
                <button
                  type="button"
                  onClick={() => setIsBagOpen(true)}
                  className="font-bold underline underline-offset-4 cursor-pointer"
                >
                  View Bag ({totalItems})
                </button>
              </div>
            )}

            {/* Accordions */}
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
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    openAccordion === "details"
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pb-3.5 space-y-1.5 text-xs text-[#554F4B] leading-relaxed">
                      <p>
                        <strong className="text-[#1A1817]">Fabric:</strong> {activeDress.fabric}
                      </p>
                      <p>
                        <strong className="text-[#1A1817]">Artisanal Craft:</strong> {activeDress.craft}
                      </p>
                      <ul className="list-disc pl-4 space-y-1">
                        {activeDress.details.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </div>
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
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    openAccordion === "care"
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <ul className="pb-3.5 list-disc pl-4 space-y-1 text-xs text-[#554F4B] leading-relaxed">
                      {activeDress.care.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#6C6560]">
              <span className="inline-flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#C7932B]" />
                <span>Complimentary Express Shipping · 14-Day Returns</span>
              </span>
              <Link
                href={`/dresses/${activeDress.slug}`}
                onClick={() => {
                  document.body.style.overflow = "";
                }}
                className="font-semibold text-[#1A1817] underline underline-offset-4 shrink-0"
              >
                Full Details ↗
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
