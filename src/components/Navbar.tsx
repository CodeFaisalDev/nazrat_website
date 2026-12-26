"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  LayoutGrid,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { DRESSES } from "@/data/dresses";
import { useStore, type CurrencyRegion } from "@/context/StoreContext";
import BrandLogo from "@/components/BrandLogo";

const NAV_LINKS = [
  { id: "showcase", label: "New Arrivals", serif: "Runway", href: "/", homeSection: "showcase" },
  { id: "collection", label: "Shop", serif: "Archive", href: "/collection", homeSection: "collection" },
  { id: "lookbook", label: "Collections", serif: "Lookbook", href: "/lookbook", homeSection: "lookbook" },
  { id: "atelier", label: "About", serif: "Atelier", href: "/atelier", homeSection: "craft" },
  { id: "concierge", label: "Care", serif: "Concierge", href: "/concierge", homeSection: "bespoke" },
] as const;

const ANNOUNCEMENTS = [
  "COMPLIMENTARY WORLDWIDE EXPRESS DISPATCH ON ALL COUTURE PIECES",
  "FIRST-PURCHASE PRIVILEGE · 50% OFF WITH CODE FIRST50 IN BAG",
  "SMALL-BATCH HANDLOOM SILK & SHISHA MIRROR DROP · LIMITED QUANTITIES",
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    totalItems,
    wishlist,
    currency,
    setCurrency,
    formatPrice,
    setIsBagOpen,
    setIsWishlistOpen,
    setIsAccountOpen,
    bagPulseTick,
    activeHeroIndex,
    isHeroDetailOpen,
    requestJumpToDress,
    requestInspectDress,
    registerCartTarget,
    introPhase,
  } = useStore();

  const activeDress = DRESSES[activeHeroIndex] ?? DRESSES[0];
  const [scrollSectionId, setScrollSectionId] =
    useState<(typeof NAV_LINKS)[number]["id"]>("showcase");
  const [hoveredNavId, setHoveredNavId] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isIndexOpen, setIsIndexOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [announcementIdx, setAnnouncementIdx] = useState(0);

  const headerShellRef = useRef<HTMLDivElement>(null);
  const mobileDrawerBackdropRef = useRef<HTMLDivElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const mobileDrawerLinksRef = useRef<HTMLDivElement>(null);
  const announcementTextRef = useRef<HTMLParagraphElement>(null);
  const navTrackRef = useRef<HTMLDivElement>(null);
  const navPillRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tickerRef = useRef<HTMLSpanElement>(null);
  const bagBtnRef = useRef<HTMLButtonElement>(null);
  const wishBtnRef = useRef<HTMLButtonElement>(null);
  const indexCurtainRef = useRef<HTMLDivElement>(null);
  const indexCardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const searchBarRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const prevWishlistCountRef = useRef(wishlist.length);

  // Rotate sleek announcement copy gently every 5 seconds
  useEffect(() => {
    const id = window.setInterval(() => {
      setAnnouncementIdx((curr) => (curr + 1) % ANNOUNCEMENTS.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!announcementTextRef.current) return;
    gsap.fromTo(
      announcementTextRef.current,
      { y: 8, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.42, ease: "power3.out" }
    );
  }, [announcementIdx]);

  const routeActiveId: (typeof NAV_LINKS)[number]["id"] | null =
    pathname === "/"
      ? scrollSectionId
      : pathname.startsWith("/collection") || pathname.startsWith("/dresses")
        ? "collection"
        : pathname.startsWith("/lookbook")
          ? "lookbook"
          : pathname.startsWith("/atelier")
            ? "atelier"
            : pathname.startsWith("/concierge")
              ? "concierge"
              : null;

  // Hide shell header cleanly behind opening curtain & when Split Detail Mode opens on Hero
  useEffect(() => {
    if (!headerShellRef.current) return;
    if (introPhase === "curtain" && pathname === "/") {
      gsap.set(headerShellRef.current, {
        y: -20,
        autoAlpha: 0,
        pointerEvents: "none",
      });
      return;
    }
    if (pathname === "/" && isHeroDetailOpen) {
      gsap.to(headerShellRef.current, {
        y: -40,
        autoAlpha: 0,
        duration: 0.34,
        ease: "power2.in",
        pointerEvents: "none",
      });
      setIsIndexOpen(false);
      setIsSearchOpen(false);
    } else {
      const revealDelay = pathname === "/" && introPhase === "revealing" ? 1.15 : 0.06;
      gsap.to(headerShellRef.current, {
        y: 0,
        autoAlpha: 1,
        duration: 0.5,
        ease: "power3.out",
        pointerEvents: "auto",
        delay: revealDelay,
      });
    }
  }, [isHeroDetailOpen, pathname, introPhase]);

  // Track active page section on Home scroll
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);
      if (pathname !== "/") return;

      const bespEl = document.getElementById("bespoke");
      const craftEl = document.getElementById("craft");
      const lookEl = document.getElementById("lookbook");
      const collEl = document.getElementById("collection");

      if (bespEl && y >= bespEl.offsetTop - 260) {
        setScrollSectionId("concierge");
      } else if (craftEl && y >= craftEl.offsetTop - 240) {
        setScrollSectionId("atelier");
      } else if (lookEl && y >= lookEl.offsetTop - 240) {
        setScrollSectionId("lookbook");
      } else if (collEl && y >= collEl.offsetTop - 240) {
        setScrollSectionId("collection");
      } else {
        setScrollSectionId("showcase");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // Predictive search matches
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DRESSES.slice(0, 4);
    return DRESSES.filter(
      (d) =>
        d.fullName.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.fabric.toLowerCase().includes(q) ||
        d.craft.toLowerCase().includes(q) ||
        d.swatchName.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  // Animate Predictive Spotlight Search bar
  useEffect(() => {
    if (!searchBarRef.current) return;
    if (isSearchOpen) {
      gsap.set(searchBarRef.current, { display: "block" });
      gsap.fromTo(
        searchBarRef.current,
        { y: -14, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.34, ease: "power3.out" }
      );
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    } else {
      gsap.to(searchBarRef.current, {
        y: -10,
        opacity: 0,
        duration: 0.24,
        ease: "power2.in",
        onComplete: () => {
          if (searchBarRef.current) gsap.set(searchBarRef.current, { display: "none" });
        },
      });
    }
  }, [isSearchOpen]);

  // Glide magnetic pill highlight smoothly to active or hovered nav link
  const moveNavPill = useCallback(
    (targetId: string | null) => {
      const pill = navPillRef.current;
      const track = navTrackRef.current;
      if (!pill || !track) return;
      if (!targetId) {
        gsap.to(pill, { opacity: 0, duration: 0.25, overwrite: "auto" });
        return;
      }
      const btn = linkRefs.current[targetId];
      if (!btn) return;
      const trackRect = track.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();

      gsap.to(pill, {
        x: btnRect.left - trackRect.left,
        width: btnRect.width,
        backgroundColor: pathname === "/" ? activeDress.accentColor : "#1A1817",
        opacity: 1,
        duration: 0.44,
        ease: "back.out(1.45)",
        overwrite: "auto",
      });
    },
    [activeDress.accentColor, pathname]
  );

  useEffect(() => {
    moveNavPill(hoveredNavId ?? routeActiveId);
  }, [hoveredNavId, routeActiveId, activeDress.accentColor, moveNavPill]);

  useEffect(() => {
    const onResize = () => moveNavPill(hoveredNavId ?? routeActiveId);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [hoveredNavId, routeActiveId, moveNavPill]);

  useEffect(() => {
    if (!tickerRef.current) return;
    gsap.fromTo(
      tickerRef.current,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.36, ease: "power3.out", overwrite: "auto" }
    );
  }, [activeHeroIndex]);

  useEffect(() => {
    if (wishlist.length > prevWishlistCountRef.current && wishBtnRef.current) {
      gsap.fromTo(
        wishBtnRef.current,
        { scale: 1 },
        { scale: 1.24, duration: 0.22, yoyo: true, repeat: 1, ease: "back.out(2)" }
      );
    }
    prevWishlistCountRef.current = wishlist.length;
  }, [wishlist.length]);

  useEffect(() => {
    registerCartTarget("navbar", bagBtnRef.current);
    return () => registerCartTarget("navbar", null);
  }, [registerCartTarget]);

  useEffect(() => {
    if (bagPulseTick === 0 || !bagBtnRef.current) return;
    gsap.fromTo(
      bagBtnRef.current,
      { scale: 1 },
      { scale: 1.18, duration: 0.24, yoyo: true, repeat: 1, ease: "elastic.out(1.15, 0.5)" }
    );
  }, [bagPulseTick]);

  // Animate full-screen Silhouette Index Curtain & support Escape close
  useEffect(() => {
    if (!isIndexOpen && !isSearchOpen && !isMobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsIndexOpen(false);
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isIndexOpen, isSearchOpen, isMobileMenuOpen]);

  // Animate Mobile Burger App Drawer
  useEffect(() => {
    const backdrop = mobileDrawerBackdropRef.current;
    const drawer = mobileDrawerRef.current;
    if (!backdrop || !drawer) return;

    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
      gsap.set(backdrop, { display: "block" });
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.32 });
      gsap.fromTo(
        drawer,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.42, ease: "power3.out" }
      );
      if (mobileDrawerLinksRef.current) {
        const items = mobileDrawerLinksRef.current.querySelectorAll(".mobile-nav-item");
        gsap.fromTo(
          items,
          { x: 16, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.34, stagger: 0.035, ease: "power3.out", delay: 0.08 }
        );
      }
    } else {
      if (!isHeroDetailOpen && !isIndexOpen) {
        document.body.style.overflow = "";
      }
      gsap.to(backdrop, {
        opacity: 0,
        duration: 0.24,
        onComplete: () => {
          if (mobileDrawerBackdropRef.current) {
            gsap.set(mobileDrawerBackdropRef.current, { display: "none" });
          }
        },
      });
      gsap.to(drawer, { xPercent: 100, duration: 0.32, ease: "power3.in" });
    }
  }, [isMobileMenuOpen, isHeroDetailOpen, isIndexOpen]);

  useEffect(() => {
    const curtain = indexCurtainRef.current;
    if (!curtain) return;
    if (isIndexOpen) {
      document.body.style.overflow = "hidden";
      gsap.set(curtain, { display: "flex" });
      gsap.fromTo(
        curtain,
        { opacity: 0, y: -16 },
        { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" }
      );
      const cards = indexCardsRef.current.filter(Boolean);
      gsap.fromTo(
        cards,
        { y: 26, opacity: 0, scale: 0.94 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.48,
          stagger: 0.035,
          ease: "power3.out",
          delay: 0.08,
        }
      );
    } else {
      if (!isHeroDetailOpen) {
        document.body.style.overflow = "";
      }
      const cards = indexCardsRef.current.filter(Boolean);
      gsap.to(cards, {
        y: 14,
        opacity: 0,
        duration: 0.2,
        stagger: 0.015,
        ease: "power2.in",
      });
      gsap.to(curtain, {
        opacity: 0,
        y: -12,
        duration: 0.3,
        delay: 0.05,
        ease: "power2.in",
        onComplete: () => {
          if (indexCurtainRef.current) gsap.set(indexCurtainRef.current, { display: "none" });
        },
      });
    }
  }, [isIndexOpen, isHeroDetailOpen]);

  const handleNavClick = (item: (typeof NAV_LINKS)[number]) => {
    setIsIndexOpen(false);
    setIsSearchOpen(false);
    document.body.style.overflow = "";

    if (pathname === "/" && item.homeSection === "showcase") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (pathname === "/" && item.id === "collection") {
      const target = document.getElementById("collection");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }

    router.push(item.href);
  };

  const pillAccent = pathname === "/" ? activeDress.accentColor : "#0B5C3C";

  return (
    <>
      <div
        ref={headerShellRef}
        className="fixed top-0 inset-x-0 z-[48] pointer-events-none"
      >
        {/* 1. Slim Top Couture Announcement Ribbon */}
        <div className="pointer-events-auto w-full h-7 bg-[#191716] text-[#ECEBE7] border-b border-white/10 px-4 md:px-10 flex items-center justify-between text-[9px] sm:text-[10px] tracking-[0.2em] uppercase font-medium">
          <span className="hidden lg:inline-flex items-center gap-1.5 text-[#D9B15F] font-semibold">
            <BrandLogo className="h-4 w-auto" />
            <span>Atelier Drop</span>
          </span>

          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <p
              ref={announcementTextRef}
              className="truncate text-center text-[#ECEBE7]/90"
            >
              {ANNOUNCEMENTS[announcementIdx]}
            </p>
          </div>

          <div className="hidden md:flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[#D9B15F] text-[#1A1817] tracking-[0.14em]">
              BDT (৳)
            </span>
          </div>
        </div>

        {/* 2. Sticky Header (Mobile: [Logo] Left | [Bag Icon + Burger Menu] Right; Desktop: 3-Capsule) */}
        <header className="px-3 sm:px-4 md:px-10 pt-2.5">
          <div className="max-w-[1460px] mx-auto flex items-center justify-between gap-2">
            {/* LEFT CAPSULE: Brand Crest + Wordmark */}
            <Link
              href="/"
              onClick={() => {
                setIsIndexOpen(false);
                setIsSearchOpen(false);
                setIsMobileMenuOpen(false);
              }}
              className={`
                pointer-events-auto group flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-1.5 rounded-full
                border transition-all duration-500 shadow-[0_8px_28px_rgba(0,0,0,0.06)]
                ${
                  isScrolled
                    ? "bg-[#FAF9F6]/94 border-black/12 backdrop-blur-xl"
                    : "bg-white/80 border-black/8 backdrop-blur-xl hover:bg-white/90"
                }
              `}
            >
              <BrandLogo className="h-6 sm:h-7 w-auto transition-transform duration-300 group-hover:scale-105" />

              <div className="flex items-center gap-2 pr-0.5">
                <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.26em] uppercase text-[#1A1817]">
                  Nazarat
                </span>
                <span className="hidden xl:inline-block h-3 w-px bg-black/15" />
                <span className="hidden xl:inline-block overflow-hidden h-4 w-[124px] text-left">
                  <span
                    ref={tickerRef}
                    className="block text-[10px] font-semibold uppercase tracking-[0.14em] truncate"
                    style={{ color: pillAccent }}
                  >
                    {String(activeHeroIndex + 1).padStart(2, "0")} · {activeDress.shortLine1}
                  </span>
                </span>
              </div>
            </Link>

            {/* CENTER CAPSULE: 5 Primary Conceptual Navigation Links + Magnetic Rail */}
            <nav
              aria-label="Primary navigation"
              className={`
                pointer-events-auto hidden md:flex flex-col items-center rounded-full
                border transition-all duration-500 shadow-[0_10px_32px_rgba(0,0,0,0.06)] overflow-hidden
                ${
                  isScrolled
                    ? "bg-[#FAF9F6]/94 border-black/12 backdrop-blur-xl"
                    : "bg-white/70 border-black/8 backdrop-blur-xl"
                }
              `}
            >
              <div ref={navTrackRef} className="relative flex items-center p-1">
                <div
                  ref={navPillRef}
                  className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full opacity-0 shadow-sm"
                  style={{ width: 80, backgroundColor: pillAccent }}
                />

                {NAV_LINKS.map((item) => {
                  const isActive = (hoveredNavId ?? routeActiveId) === item.id;
                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        linkRefs.current[item.id] = el;
                      }}
                      type="button"
                      onMouseEnter={() => setHoveredNavId(item.id)}
                      onMouseLeave={() => setHoveredNavId(null)}
                      onClick={() => handleNavClick(item)}
                      className={`
                        group relative z-10 px-3 lg:px-3.5 py-1.5 rounded-full cursor-pointer transition-colors duration-300
                        ${isActive ? "text-white" : "text-[#1A1817]/80 hover:text-white"}
                      `}
                    >
                      <span className="relative block h-4 overflow-hidden">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] leading-4 whitespace-nowrap transition-transform duration-300 group-hover:-translate-y-4">
                          {item.label}
                        </span>
                        <span className="block font-editorial italic text-[14px] leading-4 whitespace-nowrap transition-transform duration-300 group-hover:-translate-y-4">
                          {item.serif}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="w-full h-[2px] bg-black/5">
                <div
                  className="h-full transition-all duration-500 ease-out"
                  style={{
                    width: `${((activeHeroIndex + 1) / DRESSES.length) * 100}%`,
                    backgroundColor: pillAccent,
                  }}
                />
              </div>
            </nav>

            {/* RIGHT CAPSULE: Desktop Tools + Always-Accessible Bag (Extra Mobile Actions inside Burger Menu) */}
            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setIsSearchOpen((v) => !v)}
                aria-expanded={isSearchOpen}
                aria-label="Open predictive search"
                className={`
                  hidden md:flex w-8 h-8 sm:w-9 sm:h-9 rounded-full border items-center justify-center transition-all cursor-pointer shadow-xs
                  ${
                    isSearchOpen
                      ? "bg-[#1A1817] text-white border-[#1A1817]"
                      : isScrolled
                        ? "bg-[#FAF9F6]/92 text-[#1A1817] border-black/12 hover:bg-white"
                        : "bg-white/70 text-[#1A1817] border-black/8 backdrop-blur-xl hover:bg-white"
                  }
                `}
              >
                <Search className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsAccountOpen(true)}
                aria-label="Open atelier account"
                className={`
                  hidden md:flex w-8 h-8 sm:w-9 sm:h-9 rounded-full border items-center justify-center transition-all cursor-pointer shadow-xs
                  ${
                    isScrolled
                      ? "bg-[#FAF9F6]/92 text-[#1A1817] border-black/12 hover:bg-white"
                      : "bg-white/70 text-[#1A1817] border-black/8 backdrop-blur-xl hover:bg-white"
                  }
                `}
              >
                <User className="w-3.5 h-3.5" />
              </button>

              <button
                ref={wishBtnRef}
                type="button"
                onClick={() => setIsWishlistOpen(true)}
                aria-label="Open saved wishlist"
                className={`
                  relative hidden md:flex items-center gap-1 px-2.5 h-8 sm:h-9 rounded-full border text-[10px] font-bold
                  transition-all cursor-pointer shadow-xs
                  ${
                    isScrolled
                      ? "bg-[#FAF9F6]/92 text-[#1A1817] border-black/12 hover:bg-white"
                      : "bg-white/70 text-[#1A1817] border-black/8 backdrop-blur-xl hover:bg-white"
                  }
                `}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    wishlist.length > 0 ? "fill-[#751524] text-[#751524]" : "text-[#1A1817]"
                  }`}
                />
                {wishlist.length > 0 && <span>{wishlist.length}</span>}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen(false);
                  setIsIndexOpen((v) => !v);
                }}
                aria-expanded={isIndexOpen}
                aria-label="Open 10-dress runway index"
                className={`
                  hidden md:flex items-center gap-1.5 px-2.5 sm:px-3 h-8 sm:h-9 rounded-full border text-[10px] font-semibold
                  uppercase tracking-[0.16em] transition-all cursor-pointer shadow-xs
                  ${
                    isIndexOpen
                      ? "bg-[#1A1817] text-white border-[#1A1817]"
                      : isScrolled
                        ? "bg-[#FAF9F6]/92 text-[#1A1817] border-black/12 hover:bg-white"
                        : "bg-white/70 text-[#1A1817] border-black/8 backdrop-blur-xl hover:bg-white"
                  }
                `}
              >
                {isIndexOpen ? <X className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}
                <span className="hidden lg:inline">{isIndexOpen ? "Close" : "Index"}</span>
              </button>

              <button
                ref={bagBtnRef}
                type="button"
                onClick={() => setIsBagOpen(true)}
                aria-label="Open shopping bag"
                className="
                  flex items-center gap-1.5 px-3 sm:px-3.5 h-8 sm:h-9 rounded-full
                  bg-[#0B5C3C] hover:bg-[#08472E] text-white
                  text-[10px] font-bold uppercase tracking-[0.16em]
                  shadow-[0_10px_24px_rgba(11,92,60,0.28)] transition-colors cursor-pointer
                "
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#E5C67D]" />
                <span className="hidden sm:inline">Bag</span>
                <span className="min-w-4 h-4 px-1 rounded-full bg-[#E5C67D] text-[#1A1817] text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen(false);
                  setIsIndexOpen(false);
                  setIsMobileMenuOpen(true);
                }}
                aria-label="Open mobile navigation menu"
                className={`
                  md:hidden pointer-events-auto w-8 h-8 rounded-full border flex items-center justify-center
                  transition-all cursor-pointer shadow-xs shrink-0
                  ${
                    isScrolled
                      ? "bg-[#FAF9F6]/94 text-[#1A1817] border-black/12"
                      : "bg-white/85 text-[#1A1817] border-black/10 backdrop-blur-xl"
                  }
                `}
              >
                <Menu className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* PREDICTIVE COUTURE SEARCH SPOTLIGHT */}
          <div
            ref={searchBarRef}
            style={{ display: "none" }}
            className="pointer-events-auto max-w-[760px] mx-auto mt-3 rounded-3xl bg-[#FAF9F6]/98 backdrop-blur-2xl border border-black/12 shadow-[0_24px_60px_rgba(0,0,0,0.16)] p-4 md:p-5"
          >
            <div className="flex items-center gap-3 pb-3 border-b border-black/8">
              <Search className="w-4 h-4 text-[#0B5C3C] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Predictive garment search"
                placeholder="Type silk, gharara, emerald, shisha mirrors, chikankari..."
                className="flex-1 bg-transparent text-xs sm:text-sm text-[#1A1817] placeholder:text-[#8A837C] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search bar"
                className="w-7 h-7 rounded-full border border-black/12 flex items-center justify-center text-[#1A1817] hover:bg-black/5 hover:rotate-90 transition-all duration-300 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto panel-scroll">
              {searchResults.length === 0 ? (
                <p className="col-span-2 py-6 text-center text-xs text-[#6C6560]">
                  No ensembles matched &ldquo;{searchQuery}&rdquo;. Try silk, gold, ivory, or emerald.
                </p>
              ) : (
                searchResults.map((dress) => (
                  <Link
                    key={dress.id}
                    href={`/dresses/${dress.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="group flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-black/8 hover:border-[#0B5C3C]/35 transition-all"
                  >
                    <div
                      className="w-12 h-16 rounded-xl overflow-hidden shrink-0"
                      style={{ backgroundColor: dress.heroBg }}
                    >
                      <img
                        src={dress.images.front}
                        alt={dress.fullName}
                        className="w-full h-full object-contain pt-1 transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-editorial text-base font-semibold text-[#1A1817] truncate">
                        {dress.fullName}
                      </p>
                      <p className="text-[10px] text-[#6C6560] truncate">
                        {dress.category} · {dress.swatchName}
                      </p>
                      <p className="text-xs font-bold text-[#1A1817] mt-0.5">
                        {formatPrice(dress.price)}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#6C6560] group-hover:text-[#0B5C3C] group-hover:translate-x-0.5 transition-all" />
                  </Link>
                ))
              )}
            </div>
          </div>
        </header>
      </div>

      {/* FULL-SCREEN COUTURE INDEX CURTAIN */}
      <div
        ref={indexCurtainRef}
        style={{ display: "none" }}
        className="fixed inset-0 z-50 bg-[#ECEBE7]/95 backdrop-blur-2xl flex-col justify-between px-5 md:px-12 py-5 overflow-y-auto"
        aria-hidden={!isIndexOpen}
      >
        <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between pb-3.5 border-b border-black/10">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-7 w-auto" />
            <span className="text-xs font-bold uppercase tracking-[0.26em] text-[#1A1817]">
              Nazarat Runway Index · 10 Couture Silhouettes
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsIndexOpen(false)}
            aria-label="Close runway index"
            className="w-9 h-9 rounded-full border border-black/15 bg-white flex items-center justify-center hover:bg-black/5 hover:rotate-90 transition-all duration-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-w-[1440px] w-full mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 md:gap-4 py-4">
          {DRESSES.map((dress, idx) => {
            const isCurrent = idx === activeHeroIndex;
            return (
              <div
                key={dress.id}
                ref={(el) => {
                  indexCardsRef.current[idx] = el;
                }}
                onClick={() => {
                  setIsIndexOpen(false);
                  requestJumpToDress(idx);
                }}
                className={`
                  group relative rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col
                  ${isCurrent ? "ring-2 ring-offset-2 border-transparent shadow-lg" : "border-black/10 hover:border-black/30"}
                `}
                style={{
                  backgroundColor: dress.heroBg,
                  ...(isCurrent ? { ["--tw-ring-color" as string]: dress.accentColor } : {}),
                }}
              >
                <div className="relative aspect-[4/5] overflow-hidden pt-2">
                  <img
                    src={dress.images.front}
                    alt={dress.fullName}
                    className="w-full h-full object-contain object-bottom transition-transform duration-500 group-hover:scale-105"
                  />
                  <span
                    className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider text-white"
                    style={{ backgroundColor: dress.accentColor }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsIndexOpen(false);
                      requestInspectDress(dress.id);
                    }}
                    aria-label={`Inspect ${dress.fullName}`}
                    className="
                      opacity-0 group-hover:opacity-100 transition-opacity
                      absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 text-[#1A1817]
                      flex items-center justify-center shadow-sm cursor-pointer
                    "
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="bg-[#FAF9F6] px-3 py-2 border-t border-black/8">
                  <p className="font-editorial text-sm font-semibold text-[#1A1817] truncate">
                    {dress.fullName}
                  </p>
                  <p className="text-[11px] font-medium text-[#6C6560]">
                    {formatPrice(dress.price)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="max-w-[1440px] w-full mx-auto flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-black/10 text-xs text-[#6C6560]">
          <span>Click any silhouette to jump on the runway, or open dedicated storefront routes:</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/collection"
              onClick={() => setIsIndexOpen(false)}
              className="font-semibold uppercase tracking-[0.16em] text-[#1A1817] underline underline-offset-4"
            >
              Shop Archive
            </Link>
            <Link
              href="/lookbook"
              onClick={() => setIsIndexOpen(false)}
              className="font-semibold uppercase tracking-[0.16em] text-[#1A1817] underline underline-offset-4"
            >
              Lookbook
            </Link>
            <Link
              href="/atelier"
              onClick={() => setIsIndexOpen(false)}
              className="font-semibold uppercase tracking-[0.16em] text-[#1A1817] underline underline-offset-4"
            >
              About Atelier
            </Link>
            <Link
              href="/concierge"
              onClick={() => setIsIndexOpen(false)}
              className="font-semibold uppercase tracking-[0.16em] text-[#0B5C3C] underline underline-offset-4"
            >
              Track Order & Care
            </Link>
            <Link
              href="/cart"
              onClick={() => setIsIndexOpen(false)}
              className="font-semibold uppercase tracking-[0.16em] text-[#1A1817] underline underline-offset-4"
            >
              Shopping Bag
            </Link>
          </div>
        </div>
      </div>

      {/* MOBILE APP BURGER MENU DRAWER */}
      <div
        ref={mobileDrawerBackdropRef}
        style={{ display: "none" }}
        onClick={() => setIsMobileMenuOpen(false)}
        className="fixed inset-0 z-[55] bg-black/45 backdrop-blur-xs md:hidden"
        aria-hidden={!isMobileMenuOpen}
      >
        <aside
          ref={mobileDrawerRef}
          onClick={(e) => e.stopPropagation()}
          className="fixed top-0 right-0 bottom-0 w-[86vw] max-w-[360px] bg-[#FAF9F6] border-l border-black/10 shadow-[-20px_0_50px_rgba(0,0,0,0.2)] flex flex-col justify-between p-5 overflow-y-auto panel-scroll"
        >
          <div ref={mobileDrawerLinksRef} className="space-y-5">
            {/* Drawer Header */}
            <div className="mobile-nav-item flex items-center justify-between pb-4 border-b border-black/10">
              <div className="flex items-center gap-2.5">
                <BrandLogo className="h-9 w-auto" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#1A1817]">
                    Nazarat
                  </p>
                  <p className="text-[10px] text-[#6C6560]">Luxury Couture App</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close mobile menu"
                className="w-8 h-8 rounded-full border border-black/12 flex items-center justify-center hover:bg-black/5 hover:rotate-90 transition-all duration-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Mobile Search Trigger */}
            <div className="mobile-nav-item">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSearchOpen(true);
                }}
                className="w-full h-11 px-4 rounded-2xl bg-white border border-black/12 flex items-center gap-3 text-left text-xs text-[#6C6560] shadow-2xs cursor-pointer"
              >
                <Search className="w-4 h-4 text-[#0B5C3C] shrink-0" />
                <span className="truncate">Search silk, gharara, chikankari...</span>
              </button>
            </div>

            {/* Quick Action Tiles (Moved From Top Bar cleanly inside Burger) */}
            <div className="mobile-nav-item grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsAccountOpen(true);
                }}
                className="p-3 rounded-2xl bg-white border border-black/8 flex flex-col items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#1A1817] cursor-pointer"
              >
                <User className="w-4 h-4 text-[#0B5C3C]" />
                <span>Account</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsWishlistOpen(true);
                }}
                className="p-3 rounded-2xl bg-white border border-black/8 flex flex-col items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#1A1817] cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    wishlist.length > 0 ? "fill-[#751524] text-[#751524]" : "text-[#751524]"
                  }`}
                />
                <span>Saved ({wishlist.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsIndexOpen(true);
                }}
                className="p-3 rounded-2xl bg-white border border-black/8 flex flex-col items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#1A1817] cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4 text-[#1A1817]" />
                <span>10 Suits</span>
              </button>
            </div>

            {/* Primary Navigation Links */}
            <nav className="mobile-nav-item space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6C6560] px-1 mb-2">
                Explore Collections
              </p>
              {NAV_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleNavClick(item);
                  }}
                  className="w-full px-3.5 py-3 rounded-2xl bg-white/80 hover:bg-white border border-black/6 flex items-center justify-between text-left transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1A1817]">
                      {item.label}
                    </p>
                    <p className="font-editorial italic text-sm text-[#6C6560]">
                      {item.serif}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#6C6560]" />
                </button>
              ))}
            </nav>

            {/* Direct Bag & Checkout Links */}
            <div className="mobile-nav-item grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/cart"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-3 rounded-2xl bg-[#ECEBE7] text-center text-[11px] font-bold uppercase tracking-[0.14em] text-[#1A1817]"
              >
                Bag Page ({totalItems})
              </Link>
              <Link
                href="/checkout"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-3 rounded-2xl bg-[#0B5C3C] text-center text-[11px] font-bold uppercase tracking-[0.14em] text-white"
              >
                Checkout
              </Link>
            </div>
          </div>

          {/* BDT Currency Indicator */}
          <div className="pt-4 mt-6 border-t border-black/10 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6C6560]">
              Store Currency
            </p>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#1A1817] text-white flex items-center justify-between text-[11px] font-bold">
              <span>Bangladeshi Taka · BDT</span>
              <span className="px-2 py-0.5 rounded bg-[#D9B15F] text-[#1A1817]">৳</span>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
