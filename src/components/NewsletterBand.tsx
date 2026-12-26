"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Check, Copy } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function NewsletterBand() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const bandRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!innerRef.current) return;
      gsap.fromTo(
        innerRef.current,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.58,
          ease: "power3.out",
          scrollTrigger: {
            trigger: bandRef.current,
            start: "top 90%",
            once: true,
          },
        }
      );
    },
    { scope: bandRef }
  );

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText("FIRST50").catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <section
      ref={bandRef}
      aria-label="Early drop access and newsletter signup"
      className="relative w-full bg-[#0B5C3C] text-white border-t border-white/15 px-6 md:px-14 lg:px-20 pt-10 lg:pt-[84px] pb-5 lg:h-[31dvh] lg:min-h-[240px] flex items-center overflow-hidden"
    >
      {/* Subtle Architectural Watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-4 -bottom-6 font-display-hero uppercase text-[18vw] md:text-[10vw] leading-none text-white/6"
      >
        NAZARAT
      </span>

      <div
        ref={innerRef}
        className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
      >
        <div className="lg:col-span-6 space-y-1.5">
          <div className="inline-flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.26em] text-[#E5C67D]">
            <BrandLogo className="h-7 w-auto" halo="cream" />
            <span>Private Trunk Releases · Early Drop Access</span>
          </div>
          <h2 className="font-editorial text-2xl md:text-4xl font-medium leading-[1.08]">
            Receive early access to handloom drops & 50% off your first piece.
          </h2>
          <p className="text-[11px] md:text-xs text-white/75">
            One thoughtful dispatch per collection release · Instant privilege unlocked.
          </p>
        </div>

        <div className="lg:col-span-6 space-y-2.5">
          {subscribed ? (
            <div className="p-4 rounded-2xl bg-white/10 border border-[#E5C67D]/40 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-editorial text-xl text-[#E5C67D]">
                  You are on the Nazarat Private List.
                </p>
                <p className="text-xs text-white/80">
                  Apply privilege code in your bag or full checkout page:
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E5C67D] text-[#1A1817] text-xs font-bold tracking-wider cursor-pointer"
              >
                <span>FIRST50</span>
                {copiedCode ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleJoin}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
            >
              <input
                id="drop-access-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address for early drop access"
                placeholder="Enter your email for early access..."
                className="w-full sm:flex-1 h-12 shrink-0 px-5 rounded-full bg-white text-[#1A1817] placeholder:text-[#8A837C] text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#E5C67D]"
              />
              <button
                type="submit"
                className="w-full sm:w-auto h-12 px-7 rounded-full bg-[#E5C67D] hover:bg-[#f0d58e] text-[#1A1817] text-xs font-bold uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shrink-0"
              >
                <span>Unlock FIRST50</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
