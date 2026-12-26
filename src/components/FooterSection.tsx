"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Globe } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import BrandLogo from "@/components/BrandLogo";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function FooterSection() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { selectCategoryAndScroll } = useStore();
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!wordmarkRef.current) return;
      gsap.fromTo(
        wordmarkRef.current,
        { y: 20, opacity: 0.04 },
        {
          y: 0,
          opacity: 0.14,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: wordmarkRef.current,
            start: "top 98%",
            once: true,
          },
        }
      );
    },
    { scope: footerRef }
  );

  return (
    <footer
      ref={footerRef}
      className={`w-full bg-[#191716] text-[#ECEBE7] px-6 md:px-14 lg:px-20 pt-8 md:pt-10 pb-4 overflow-hidden flex flex-col justify-between ${
        isHome ? "lg:h-[69dvh] lg:min-h-[460px]" : ""
      }`}
    >
      {/* Full-Screen Width 4-Column Architecture */}
      <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 pb-8 border-b border-white/10">
        {/* Brand Column */}
        <div className="md:col-span-4 space-y-3">
          <div className="inline-flex items-center gap-2.5">
            <BrandLogo className="h-10 w-auto drop-shadow-[0_4px_12px_rgba(217,177,95,0.25)]" />
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#D9B15F] font-semibold">
              House of Nazarat
            </span>
          </div>
          <h2 className="font-editorial text-2xl md:text-4xl font-medium leading-tight">
            Contemporary South Asian couture anchored in timeless craft.
          </h2>
          <p className="text-xs text-white/55 leading-relaxed">
            Kala Ghoda Flagship Salon, Mumbai · Mehrauli Trunk Residence, New Delhi.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/75">
            <a href="#showcase" className="hover:text-[#D9B15F] transition-colors">
              Instagram
            </a>
            <span className="text-white/25">·</span>
            <a href="#lookbook" className="hover:text-[#D9B15F] transition-colors">
              Pinterest
            </a>
            <span className="text-white/25">·</span>
            <Link href="/concierge" className="hover:text-[#D9B15F] transition-colors">
              WhatsApp Atelier
            </Link>
          </div>
        </div>

        {/* Shop + Customer Care paired 2-col on mobile app layout */}
        <div className="md:col-span-5 grid grid-cols-2 gap-6">
          <div className="space-y-2.5 text-xs">
            <p className="uppercase tracking-[0.2em] text-white/50 font-semibold">Shop</p>
            <ul className="space-y-2 text-white/80">
              <li>
                <Link href="/" className="hover:text-[#D9B15F] transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/collection" className="hover:text-[#D9B15F] transition-colors">
                  Shop Archive (10)
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => selectCategoryAndScroll("Festive Silk")}
                  className="hover:text-[#D9B15F] transition-colors cursor-pointer"
                >
                  Festive Silk
                </button>
              </li>
              <li>
                <Link href="/lookbook" className="hover:text-[#D9B15F] transition-colors">
                  Editorial Lookbook
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="uppercase tracking-[0.2em] text-white/50 font-semibold">
              Customer Care
            </p>
            <ul className="space-y-2 text-white/80">
              <li>
                <Link href="/cart" className="hover:text-[#D9B15F] transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-[#D9B15F] transition-colors">
                  Couture Checkout
                </Link>
              </li>
              <li>
                <Link href="/concierge" className="hover:text-[#D9B15F] transition-colors">
                  Track Order & FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/dresses/noor-ivory-gharara"
                  className="hover:text-[#D9B15F] transition-colors"
                >
                  Size & Fit Guide
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Company & Currency Selector */}
        <div className="md:col-span-3 space-y-4 text-xs">
          <div className="space-y-2.5">
            <p className="uppercase tracking-[0.2em] text-white/50 font-semibold">Company</p>
            <ul className="space-y-2 text-white/80">
              <li>
                <Link href="/atelier" className="hover:text-[#D9B15F] transition-colors">
                  About House of Nazarat
                </Link>
              </li>
              <li>
                <Link href="/atelier#craft" className="hover:text-[#D9B15F] transition-colors">
                  Craft & Sustainability
                </Link>
              </li>
              <li>
                <Link href="/concierge" className="hover:text-[#D9B15F] transition-colors">
                  Contact Client Concierge
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-white/10">
            <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-white/55 font-semibold">
              <Globe className="w-3.5 h-3.5 text-[#D9B15F]" />
              <span>Store Currency</span>
            </p>
            <div className="w-full h-9 px-3 rounded-xl bg-white/10 border border-white/15 text-xs text-white flex items-center justify-between">
              <span>Bangladeshi Taka · BDT</span>
              <span className="px-1.5 py-0.5 rounded bg-[#D9B15F] text-[#1A1817] text-[10px] font-bold">
                ৳
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Trust Pills & Copyright */}
      <div className="w-full pt-4 pb-3 flex flex-wrap items-center justify-between gap-4 border-b border-white/8">
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white/75">
          {["VISA", "MASTERCARD", "AMEX", "BKASH", "NAGAD"].map((badge) => (
            <span
              key={badge}
              className="px-2.5 py-1 rounded border border-white/15 bg-white/5"
            >
              {badge}
            </span>
          ))}
        </div>
        <p className="text-[11px] text-white/45 tracking-wider">
          © {new Date().getFullYear()} NAZARAT COUTURE · CRAFTED WITH PURE SILK & ARTISAN ZARI
        </p>
      </div>

      {/* Full-Screen Width Edge-to-Edge Stretched Wordmark */}
      <div
        ref={wordmarkRef}
        aria-hidden="true"
        className="w-full pt-2 flex items-end justify-between font-display-hero uppercase text-[15vw] md:text-[13vw] lg:text-[clamp(4.5rem,11.5vw,10.5rem)] leading-[0.78] text-white select-none"
        style={{ opacity: 0.14 }}
      >
        {"NAZARAT".split("").map((char, idx) => (
          <span key={idx}>{char}</span>
        ))}
      </div>
    </footer>
  );
}
