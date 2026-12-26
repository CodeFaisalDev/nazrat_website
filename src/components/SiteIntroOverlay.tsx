"use client";

import React, { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import BrandLogo from "@/components/BrandLogo";
import { useStore } from "@/context/StoreContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

/**
 * Quiet-Luxury Minimalist Website Opening:
 * Clean alabaster studio canvas with centered NAZARAT crest, tracked wordmark,
 * and a single 1px hairline draw that smoothly dissolves into the one-by-one
 * Hero element stagger reveal.
 */
export default function SiteIntroOverlay() {
  const pathname = usePathname();
  const { setIntroPhase } = useStore();
  const [done, setDone] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const crestRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  const finishIntroCleanly = () => {
    setIntroPhase("done");
    setDone(true);
  };

  useGSAP(
    () => {
      if (typeof window === "undefined" || !rootRef.current) return;

      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const isDirectDetail = pathname?.startsWith("/dresses/");

      if (reducedMotion || isDirectDetail) {
        setIntroPhase("done");
        gsap.to(rootRef.current, {
          opacity: 0,
          duration: 0.2,
          ease: "power2.out",
          onComplete: finishIntroCleanly,
        });
        return;
      }

      const tl = gsap.timeline({
        onComplete: finishIntroCleanly,
      });

      gsap.set(progressLineRef.current, { scaleX: 0.06 });

      // Phase 1 (0.00s - 0.56s): Whisper-clean crest poise + single hairline trace
      tl.fromTo(
        crestRef.current,
        { scale: 0.94 },
        { scale: 1, duration: 0.52, ease: "power2.out" },
        0
      )
        .fromTo(
          wordmarkRef.current,
          { opacity: 0.65, y: 4 },
          { opacity: 1, y: 0, duration: 0.48, ease: "power2.out" },
          0.04
        )
        .to(
          progressLineRef.current,
          { scaleX: 1, duration: 0.54, ease: "power3.inOut" },
          0.04
        );

      // Phase 2 (0.58s - 1.08s): Trigger sequential Hero fade-in live while alabaster veil lifts softly away
      tl.add(() => {
        setIntroPhase("revealing");
      }, 0.58)
        .to(
          lockupRef.current,
          { y: -10, opacity: 0, duration: 0.36, ease: "power2.inOut" },
          0.56
        )
        .to(
          rootRef.current,
          { opacity: 0, duration: 0.5, ease: "power2.inOut" },
          0.62
        );
    },
    { scope: rootRef }
  );

  if (done) return null;

  return (
    <div
      ref={rootRef}
      data-site-intro="active"
      aria-hidden="true"
      className="fixed inset-0 z-[95] pointer-events-none bg-[#ECEBE7] flex items-center justify-center select-none will-change-[opacity]"
    >
      <div
        ref={lockupRef}
        className="flex flex-col items-center text-center px-6 will-change-transform"
      >
        <div ref={crestRef} className="will-change-transform">
          <BrandLogo className="h-11 sm:h-12 w-auto" />
        </div>

        <div
          ref={wordmarkRef}
          className="mt-4 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.5em] pl-[0.5em] text-[#1A1817] will-change-transform"
        >
          Nazarat
        </div>

        <div className="mt-4 w-24 h-px bg-[#1A1817]/12 overflow-hidden">
          <div
            ref={progressLineRef}
            className="w-full h-full bg-[#1A1817] origin-left will-change-transform"
          />
        </div>
      </div>
    </div>
  );
}
