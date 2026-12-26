"use client";

import React, { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { useStore, type BagFlightRequest } from "@/context/StoreContext";

const DWELL_MS = 3000;
const RING_RADIUS = 13;
const RING_CIRC = 2 * Math.PI * RING_RADIUS;
const TRAIL_COUNT = 5;

interface TrailPoint {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  baseSize: number;
}

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  maxAge: number;
  color: string;
}

export default function BagTransferOverlay() {
  const {
    bagFlightRequest,
    totalItems,
    isHeroDetailOpen,
    setIsBagOpen,
    getCartTarget,
    notifyCartArrival,
  } = useStore();

  const bagWrapRef = useRef<HTMLButtonElement>(null);
  const bagImgWrapRef = useRef<HTMLDivElement>(null);
  const bagMouthGlowRef = useRef<HTMLDivElement>(null);
  const bagBadgeRef = useRef<HTMLSpanElement>(null);
  const ringCircleRef = useRef<SVGCircleElement>(null);

  const silkWrapRef = useRef<HTMLDivElement>(null);
  const silkImgRef = useRef<HTMLImageElement>(null);
  const silkTrailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const silkTrailImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const bagTrailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const trailCanvasRef = useRef<HTMLCanvasElement>(null);

  const canvasModeRef = useRef<"none" | "silk" | "bag">("none");
  const lastActiveCanvasModeRef = useRef<"silk" | "bag">("silk");
  const trailColorRef = useRef<string>("#D9B15F");
  const ribbonPointsRef = useRef<TrailPoint[]>([]);
  const particlesRef = useRef<TrailParticle[]>([]);
  const lastSamplePtRef = useRef<{ x: number; y: number } | null>(null);
  const tickerAttachedRef = useRef(false);

  const bagActiveRef = useRef(false);
  const isFlyingOutRef = useRef(false);
  const dwellTimerRef = useRef<number | null>(null);
  const ringTweenRef = useRef<gsap.core.Tween | null>(null);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const flightTlRef = useRef<gsap.core.Timeline | null>(null);
  const isDetailRef = useRef(isHeroDetailOpen);

  useEffect(() => {
    isDetailRef.current = isHeroDetailOpen;
  }, [isHeroDetailOpen]);

  const clearTimers = useCallback(() => {
    if (dwellTimerRef.current !== null) {
      window.clearTimeout(dwellTimerRef.current);
      dwellTimerRef.current = null;
    }
    ringTweenRef.current?.kill();
    ringTweenRef.current = null;
  }, []);

  const hideTrails = useCallback(() => {
    silkTrailRefs.current.forEach((el) => {
      if (el) gsap.set(el, { autoAlpha: 0 });
    });
    bagTrailRefs.current.forEach((el) => {
      if (el) gsap.set(el, { autoAlpha: 0 });
    });
    canvasModeRef.current = "none";
  }, []);

  // Synchronized gsap.ticker HTML5 Canvas tapered silk/emerald ribbon & stardust trail renderer
  const renderTrailFrame = useCallback((_time: number, deltaTime: number) => {
    const canvas = trailCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
    }

    const dt = Math.min((deltaTime || 16.67) / 1000, 0.05);
    const mode = canvasModeRef.current;
    const activeStyleMode = mode === "none" ? lastActiveCanvasModeRef.current : mode;
    const emitter = mode === "silk" ? silkWrapRef.current : mode === "bag" ? bagWrapRef.current : null;

    if (emitter && mode !== "none") {
      const style = window.getComputedStyle(emitter);
      if (style.visibility !== "hidden" && parseFloat(style.opacity) > 0.06) {
        const rect = emitter.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * (mode === "silk" ? 0.52 : 0.45);
        const prev = lastSamplePtRef.current;
        const dx = prev ? cx - prev.x : 0;
        const dy = prev ? cy - prev.y : 0;
        const dist = Math.hypot(dx, dy);

        if (!prev || dist > 1.2) {
          ribbonPointsRef.current.push({
            x: cx,
            y: cy,
            age: 0,
            maxAge: mode === "bag" ? 0.56 : 0.48,
            baseSize: mode === "bag" ? Math.max(26, rect.width * 0.3) : Math.max(22, rect.width * 0.16),
          });

          const count = mode === "bag" ? 6 : 5;
          const palette =
            mode === "bag"
              ? ["#D9B15F", "#0B5C3C", "#F5DC93", "#158055"]
              : ["#D9B15F", "#E5C67D", "#F7E6B7", "#FFF8E7"];

          for (let i = 0; i < count; i++) {
            const spread = mode === "bag" ? 22 : 18;
            particlesRef.current.push({
              x: cx + (Math.random() - 0.5) * spread,
              y: cy + (Math.random() - 0.5) * spread,
              vx: -dx * 1.15 + (Math.random() - 0.5) * 44,
              vy: -dy * 1.15 + (Math.random() - 0.5) * 44,
              radius: (mode === "bag" ? 3 : 2.6) + Math.random() * 2.8,
              age: 0,
              maxAge: 0.42 + Math.random() * 0.24,
              color: palette[i % palette.length],
            });
          }

          lastSamplePtRef.current = { x: cx, y: cy };
        }
      }
    }

    // Age points and particles
    ribbonPointsRef.current = ribbonPointsRef.current.filter((p) => {
      p.age += dt;
      return p.age < p.maxAge;
    });
    particlesRef.current = particlesRef.current.filter((pt) => {
      pt.age += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.92;
      pt.vy *= 0.92;
      return pt.age < pt.maxAge;
    });

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, vw, vh);

    const pts = ribbonPointsRef.current;
    if (pts.length > 2) {
      // Smooth Catmull-style midpoint subdivision for liquid Bezier curvature
      const smoothPts: { x: number; y: number; life: number; w: number }[] = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const l0 = Math.max(0, 1 - p0.age / p0.maxAge);
        const l1 = Math.max(0, 1 - p1.age / p1.maxAge);
        smoothPts.push({ x: p0.x, y: p0.y, life: l0, w: p0.baseSize * l0 });
        smoothPts.push({
          x: (p0.x + p1.x) * 0.5,
          y: (p0.y + p1.y) * 0.5,
          life: (l0 + l1) * 0.5,
          w: ((p0.baseSize * l0 + p1.baseSize * l1) * 0.5),
        });
      }
      const lastP = pts[pts.length - 1];
      const lastL = Math.max(0, 1 - lastP.age / lastP.maxAge);
      smoothPts.push({ x: lastP.x, y: lastP.y, life: lastL, w: lastP.baseSize * lastL });

      // Render as single unified closed tapered polygon -> ZERO overlap joints or corner dots!
      const drawTaperedRibbon = (
        halfWidthScale: number,
        fillStyle: string,
        alpha: number,
        shadowColor: string,
        shadowBlur: number
      ) => {
        if (smoothPts.length < 3) return;
        const leftEdge: { x: number; y: number }[] = [];
        const rightEdge: { x: number; y: number }[] = [];

        for (let i = 0; i < smoothPts.length; i++) {
          const pPrev = smoothPts[Math.max(0, i - 1)];
          const pNext = smoothPts[Math.min(smoothPts.length - 1, i + 1)];
          const dx = pNext.x - pPrev.x;
          const dy = pNext.y - pPrev.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const taper = Math.pow(i / (smoothPts.length - 1), 1.35) * smoothPts[i].life;
          const halfW = Math.max(0.6, smoothPts[i].w * 0.5 * halfWidthScale * taper);
          leftEdge.push({ x: smoothPts[i].x + nx * halfW, y: smoothPts[i].y + ny * halfW });
          rightEdge.push({ x: smoothPts[i].x - nx * halfW, y: smoothPts[i].y - ny * halfW });
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowBlur = shadowBlur;
        ctx.shadowColor = shadowColor;
        ctx.fillStyle = fillStyle;
        ctx.beginPath();
        ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
        for (let i = 1; i < leftEdge.length; i++) {
          ctx.lineTo(leftEdge[i].x, leftEdge[i].y);
        }
        for (let i = rightEdge.length - 1; i >= 0; i--) {
          ctx.lineTo(rightEdge[i].x, rightEdge[i].y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      const outerColor = activeStyleMode === "bag" ? "#0B5C3C" : "#D9B15F";
      const glowColor =
        activeStyleMode === "bag" ? "rgba(11, 92, 60, 0.52)" : "rgba(217, 177, 95, 0.65)";

      drawTaperedRibbon(1.0, outerColor, 0.34, glowColor, 18);
      drawTaperedRibbon(0.42, "#E5C67D", 0.72, "rgba(229, 198, 125, 0.7)", 10);
      drawTaperedRibbon(0.16, "#FFF7DF", 0.88, "rgba(255, 247, 223, 0.8)", 4);
    }

    // Sparkling stardust shimmer trailing along the path
    particlesRef.current.forEach((pt) => {
      const life = 1 - pt.age / pt.maxAge;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(0.8, pt.radius * life), 0, Math.PI * 2);
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.min(1, life * 0.92);
      ctx.fill();
    });
    ctx.restore();

    if (mode === "none" && pts.length === 0 && particlesRef.current.length === 0) {
      if (tickerAttachedRef.current) {
        gsap.ticker.remove(renderTrailFrame);
        tickerAttachedRef.current = false;
      }
    }
  }, []);

  const startCanvasTrail = useCallback((mode: "silk" | "bag", color: string) => {
    canvasModeRef.current = mode;
    lastActiveCanvasModeRef.current = mode;
    trailColorRef.current = color;
    lastSamplePtRef.current = null;
    if (!tickerAttachedRef.current) {
      gsap.ticker.add(renderTrailFrame);
      tickerAttachedRef.current = true;
    }
  }, [renderTrailFrame]);

  const getBagRestRect = useCallback((mode: "detail" | "collection") => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isDesktop = vw >= 1024;

    if (mode === "detail" && isDesktop) {
      const panelWidth = Math.min(vw * 0.46, 660);
      const bagW = vw >= 1280 ? 122 : 108;
      const bagH = Math.round(bagW * (900 / 565));
      const left = Math.max(16, vw - panelWidth - bagW - 18);
      const top = Math.max(76, vh - bagH - Math.round(vh * 0.08));
      return { left, top, width: bagW, height: bagH };
    }

    if (mode === "detail" && !isDesktop) {
      const bagW = 82;
      const bagH = Math.round(bagW * (900 / 565));
      const left = vw - bagW - 16;
      const top = Math.max(60, Math.round(vh * 0.44) - bagH - 12);
      return { left, top, width: bagW, height: bagH };
    }

    const bagW = isDesktop ? 116 : 86;
    const bagH = Math.round(bagW * (900 / 565));
    return {
      left: vw - bagW - 24,
      top: vh - bagH - 24,
      width: bagW,
      height: bagH,
    };
  }, []);

  // Helper to animate the luminous curved motion streak path
  // Stage 4: Carry-to-Cart Icon curved flight with 5 staggered bag echoes & Canvas comet trail
  const flyBagToCart = useCallback(
    (preferNavbar = false) => {
      const bagEl = bagWrapRef.current;
      if (!bagEl || !bagActiveRef.current || isFlyingOutRef.current) return;

      clearTimers();
      isFlyingOutRef.current = true;

      const targetEl =
        (preferNavbar ? getCartTarget("navbar") : null) ??
        getCartTarget(isDetailRef.current ? "detail" : "navbar") ??
        getCartTarget("navbar");

      const currentRect = bagEl.getBoundingClientRect();
      const targetRect = targetEl
        ? targetEl.getBoundingClientRect()
        : {
            left: window.innerWidth - 52,
            top: 24,
            width: 32,
            height: 32,
          };

      const startCenterX = currentRect.left + currentRect.width / 2;
      const startCenterY = currentRect.top + currentRect.height / 2;
      const endCenterX = targetRect.left + targetRect.width / 2;
      const endCenterY = targetRect.top + targetRect.height / 2;

      const destLeft = endCenterX - currentRect.width / 2;
      const destTop = endCenterY - currentRect.height / 2;

      flightTlRef.current?.kill();
      startCanvasTrail("bag", "#0B5C3C");
      const tl = gsap.timeline({
        onComplete: () => {
          bagActiveRef.current = false;
          isFlyingOutRef.current = false;
          canvasModeRef.current = "none";
          gsap.set(bagEl, { autoAlpha: 0, pointerEvents: "none" });
          hideTrails();
          notifyCartArrival();
        },
      });
      flightTlRef.current = tl;

      // Setup 5 staggered emerald motion-trail echoes right behind the bag
      const trailOpacities = [0.62, 0.46, 0.32, 0.2, 0.11];
      bagTrailRefs.current.forEach((trailEl, idx) => {
        if (!trailEl) return;
        const delay = 0.14 + (idx + 1) * 0.038;
        gsap.set(trailEl, {
          left: currentRect.left,
          top: currentRect.top,
          width: currentRect.width,
          height: currentRect.height,
          x: 0,
          y: 0,
          scale: 0.96 - idx * 0.06,
          rotation: 0,
          autoAlpha: trailOpacities[idx],
        });

        tl.to(
          trailEl,
          {
            left: destLeft,
            duration: 0.56,
            ease: "power2.inOut",
          },
          delay
        )
          .to(
            trailEl,
            {
              top: destTop,
              duration: 0.56,
              ease: "power3.in",
            },
            delay
          )
          .to(
            trailEl,
            {
              scale: 0.12,
              rotation: 14,
              autoAlpha: 0,
              duration: 0.54,
              ease: "power2.in",
            },
            delay
          );
      });

      // Primary bag lift anticipation + curved carry flight
      tl.to(bagEl, {
        y: -18,
        scale: 1.12,
        rotation: -8,
        duration: 0.15,
        ease: "back.out(2.05)",
      });

      tl.to(
        bagEl,
        {
          left: destLeft,
          duration: 0.56,
          ease: "power2.inOut",
        },
        0.14
      );

      tl.to(
        bagEl,
        {
          top: destTop,
          y: 0,
          duration: 0.56,
          ease: "power3.in",
        },
        0.14
      );

      tl.to(
        bagEl,
        {
          scale: 0.16,
          rotation: 14,
          duration: 0.52,
          ease: "power2.in",
        },
        0.18
      );

      tl.to(
        bagEl,
        {
          autoAlpha: 0,
          duration: 0.16,
          ease: "power1.in",
        },
        0.54
      );
    },
    [clearTimers, getCartTarget, notifyCartArrival, hideTrails, startCanvasTrail]
  );

  // Start or reset the 3-second atelier dwell countdown
  const scheduleDwellExit = useCallback(() => {
    clearTimers();
    if (ringCircleRef.current) {
      gsap.set(ringCircleRef.current, { strokeDashoffset: 0, opacity: 1 });
      ringTweenRef.current = gsap.to(ringCircleRef.current, {
        strokeDashoffset: RING_CIRC,
        duration: DWELL_MS / 1000,
        ease: "none",
      });
    }
    dwellTimerRef.current = window.setTimeout(() => {
      flyBagToCart(false);
    }, DWELL_MS);
  }, [clearTimers, flyBagToCart]);

  // Stages 1 -> 2 -> 3 with Feathered Silk Motion Trails + Bag Overshoot
  const playAddSequence = useCallback(
    (req: BagFlightRequest) => {
      const bagEl = bagWrapRef.current;
      const bagImgEl = bagImgWrapRef.current;
      const glowEl = bagMouthGlowRef.current;
      const silkEl = silkWrapRef.current;
      const silkImg = silkImgRef.current;
      if (!bagEl || !bagImgEl || !silkEl || !silkImg) return;

      clearTimers();
      flightTlRef.current?.kill();
      activeTlRef.current?.kill();
      isFlyingOutRef.current = false;

      const rest = getBagRestRect(req.mode);
      const alreadyVisible = bagActiveRef.current;
      bagActiveRef.current = true;

      if (!alreadyVisible) {
        gsap.set(bagEl, {
          left: rest.left,
          top: rest.top,
          width: rest.width,
          height: rest.height,
          x: 0,
          y: 48,
          scale: 0.54,
          rotation: -11,
          autoAlpha: 0,
          pointerEvents: "auto",
        });
      } else {
        gsap.to(bagEl, {
          left: rest.left,
          top: rest.top,
          width: rest.width,
          height: rest.height,
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          autoAlpha: 1,
          pointerEvents: "auto",
          duration: 0.28,
          ease: "back.out(1.4)",
        });
      }

      silkImg.src = req.dress.images.front;
      const src = req.sourceRect ?? {
        left: window.innerWidth * 0.25,
        top: window.innerHeight * 0.2,
        width: 240,
        height: 420,
      };

      const mouthX = rest.left + rest.width * 0.5;
      const mouthY = rest.top + rest.height * 0.24;
      const srcCenterX = src.left + src.width * 0.5;
      const srcCenterY = src.top + src.height * 0.5;
      const midCenterX = (srcCenterX + mouthX) * 0.5;
      const arcCenterY = Math.min(src.top + src.height * 0.36, mouthY - 88);

      gsap.set(silkEl, {
        left: src.left,
        top: src.top,
        width: src.width,
        height: src.height,
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        skewX: 0,
        rotation: 0,
        clipPath: "inset(0% 0% 0% 0% round 0px)",
        autoAlpha: 1,
      });

      const tl = gsap.timeline({
        onComplete: () => {
          canvasModeRef.current = "none";
          gsap.set(silkEl, { autoAlpha: 0 });
          silkTrailRefs.current.forEach((el) => {
            if (el) gsap.set(el, { autoAlpha: 0 });
          });
          scheduleDwellExit();
        },
      });
      activeTlRef.current = tl;
      startCanvasTrail("silk", req.dress.accentColor);

      // Stage 1: Bag conjuration with rich overshoot bounce
      if (!alreadyVisible) {
        tl.to(
          bagEl,
          {
            y: 0,
            scale: 1,
            rotation: 0,
            autoAlpha: 1,
            duration: 0.54,
            ease: "back.out(2.15)",
          },
          0
        );
      } else {
        tl.to(
          bagImgEl,
          {
            y: -10,
            scale: 1.11,
            duration: 0.2,
            ease: "back.out(2.0)",
          },
          0
        );
      }

      if (glowEl) {
        tl.fromTo(
          glowEl,
          { scale: 0.4, opacity: 0 },
          { scale: 1.35, opacity: 0.95, duration: 0.42, ease: "power2.out" },
          0.1
        ).to(
          glowEl,
          { scale: 0.7, opacity: 0, duration: 0.35, ease: "power2.in" },
          0.64
        );
      }

      // Animate primary silk pull + 5 staggered silk motion-trail echoes
      const runSilkPath = (
        el: HTMLElement,
        startOffset: number,
        peakAlpha: number,
        blurCss = false
      ) => {
        tl.to(
          el,
          {
            y: -20,
            scaleX: 0.88,
            scaleY: 1.02,
            skewX: -4,
            clipPath: "inset(12% 10% 6% 10% round 28px)",
            autoAlpha: peakAlpha,
            duration: 0.2,
            ease: "power2.out",
          },
          startOffset
        )
          .to(
            el,
            {
              left: midCenterX - src.width * 0.5,
              top: arcCenterY - src.height * 0.5,
              y: 0,
              scaleX: 0.42,
              scaleY: 0.68,
              skewX: 12,
              rotation: 10,
              clipPath: "inset(14% 16% 14% 16% round 32px)",
              duration: 0.24,
              ease: "power1.in",
            },
            startOffset + 0.18
          )
          .to(
            el,
            {
              left: mouthX - src.width * 0.5,
              top: mouthY - 26 - src.height * 0.5,
              scaleX: 0.18,
              scaleY: 0.28,
              skewX: -6,
              rotation: 3,
              clipPath: "inset(24% 20% 26% 20% round 36px)",
              duration: 0.22,
              ease: "power2.out",
            },
            startOffset + 0.4
          )
          .to(
            el,
            {
              top: mouthY + 22 - src.height * 0.5,
              scaleX: 0.1,
              scaleY: 0.11,
              skewX: 0,
              rotation: 0,
              clipPath: "inset(38% 24% 44% 24% round 36px)",
              autoAlpha: 0,
              duration: 0.22,
              ease: "power3.in",
            },
            startOffset + 0.59
          );

        if (blurCss) {
          gsap.set(el, { filter: "blur(2.5px)" });
        }
      };

      runSilkPath(silkEl, 0.05, 1, false);

      // 5 trailing silk echoes following at +36ms increments
      const silkTrailAlphas = [0.65, 0.48, 0.34, 0.22, 0.12];
      silkTrailRefs.current.forEach((trailEl, idx) => {
        const trailImg = silkTrailImgRefs.current[idx];
        if (!trailEl || !trailImg) return;
        trailImg.src = req.dress.images.front;
        gsap.set(trailEl, {
          left: src.left,
          top: src.top,
          width: src.width,
          height: src.height,
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          rotation: 0,
          clipPath: "inset(12% 10% 6% 10% round 28px)",
          autoAlpha: 0,
        });
        runSilkPath(trailEl, 0.05 + (idx + 1) * 0.036, silkTrailAlphas[idx], true);
      });

      // Synchronized tactile weight catch + elastic overshoot rebound on bag
      tl.to(
        bagImgEl,
        {
          y: 8,
          scaleX: 1.09,
          scaleY: 0.88,
          rotation: 3,
          duration: 0.13,
          ease: "power2.out",
        },
        0.72
      ).to(
        bagImgEl,
        {
          y: 0,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          duration: 0.58,
          ease: "elastic.out(1.35, 0.42)",
        },
        0.85
      );

      if (bagBadgeRef.current) {
        tl.fromTo(
          bagBadgeRef.current,
          { scale: 0.55 },
          { scale: 1.44, duration: 0.2, ease: "back.out(2.2)" },
          0.74
        ).to(
          bagBadgeRef.current,
          { scale: 1, duration: 0.4, ease: "elastic.out(1.25, 0.42)" },
          0.92
        );
      }
    },
    [clearTimers, getBagRestRect, scheduleDwellExit, startCanvasTrail]
  );

  useEffect(() => {
    if (!bagFlightRequest) return;
    playAddSequence(bagFlightRequest);
  }, [bagFlightRequest, playAddSequence]);

  useEffect(() => {
    if (!isHeroDetailOpen && bagActiveRef.current && !isFlyingOutRef.current) {
      flyBagToCart(true);
    }
  }, [isHeroDetailOpen, flyBagToCart]);

  useEffect(() => {
    return () => {
      clearTimers();
      activeTlRef.current?.kill();
      flightTlRef.current?.kill();
      canvasModeRef.current = "none";
      if (tickerAttachedRef.current) {
        gsap.ticker.remove(renderTrailFrame);
        tickerAttachedRef.current = false;
      }
    };
  }, [clearTimers, renderTrailFrame]);

  const handleBagClick = () => {
    clearTimers();
    activeTlRef.current?.kill();
    flightTlRef.current?.kill();
    bagActiveRef.current = false;
    isFlyingOutRef.current = false;
    hideTrails();
    if (bagWrapRef.current) {
      gsap.to(bagWrapRef.current, {
        scale: 0.78,
        autoAlpha: 0,
        duration: 0.22,
        ease: "power2.in",
        pointerEvents: "none",
      });
    }
    setIsBagOpen(true);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {/* Live gsap.ticker HTML5 Canvas silk-ribbon & zari stardust motion trail layer */}
      <canvas
        ref={trailCanvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none"
      />

      {/* 5 Staggered Silk Motion-Trail Echoes */}
      {Array.from({ length: TRAIL_COUNT }).map((_, idx) => (
        <div
          key={`silk-trail-${idx}`}
          ref={(el) => {
            silkTrailRefs.current[idx] = el;
          }}
          style={{ opacity: 0, visibility: "hidden" }}
          className="fixed pointer-events-none will-change-transform origin-center"
        >
          <img
            ref={(el) => {
              silkTrailImgRefs.current[idx] = el;
            }}
            src="/assets/dresses/5/front.webp"
            alt=""
            draggable={false}
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 15%, black 29%, black 84%, transparent 99%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 15%, black 29%, black 84%, transparent 99%)",
              filter: "drop-shadow(0 0 12px rgba(217, 177, 95, 0.45))",
            }}
            className="w-full h-full object-contain"
          />
        </div>
      ))}

      {/* Primary Silk-Pull Dress Phantom */}
      <div
        ref={silkWrapRef}
        style={{ opacity: 0, visibility: "hidden" }}
        className="fixed pointer-events-none will-change-transform origin-center"
      >
        <img
          ref={silkImgRef}
          src="/assets/dresses/5/front.webp"
          alt=""
          draggable={false}
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 15%, black 29%, black 84%, transparent 99%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 15%, black 29%, black 84%, transparent 99%)",
          }}
          className="w-full h-full object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.22)]"
        />
      </div>

      {/* 5 Staggered Emerald Bag Motion-Trail Echoes during Carry-to-Cart Flight */}
      {Array.from({ length: TRAIL_COUNT }).map((_, idx) => (
        <div
          key={`bag-trail-${idx}`}
          ref={(el) => {
            bagTrailRefs.current[idx] = el;
          }}
          style={{
            opacity: 0,
            visibility: "hidden",
            filter: "blur(1.4px) drop-shadow(0 8px 18px rgba(11, 92, 60, 0.42))",
          }}
          className="fixed pointer-events-none will-change-transform origin-bottom"
        >
          <img
            src="/assets/bag.webp"
            alt=""
            draggable={false}
            className="w-full h-full object-contain opacity-90"
          />
        </div>
      ))}

      {/* Primary Transient Emerald NAZARAT Bag */}
      <button
        ref={bagWrapRef}
        type="button"
        onClick={handleBagClick}
        aria-label="Open Nazarat shopping bag"
        style={{ opacity: 0, visibility: "hidden" }}
        className="fixed cursor-pointer focus:outline-none group"
      >
        <div
          ref={bagMouthGlowRef}
          className="pointer-events-none absolute top-[12%] left-1/2 -translate-x-1/2 w-[78%] aspect-square rounded-full bg-[radial-gradient(circle,rgba(229,198,125,0.75)_0%,rgba(229,198,125,0)_70%)] opacity-0"
        />

        <div ref={bagImgWrapRef} className="relative w-full h-full origin-bottom">
          <img
            src="/assets/bag.webp"
            alt="Nazarat Couture Carry Bag"
            draggable={false}
            className="w-full h-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.26)] transition-transform duration-300 group-hover:scale-[1.04]"
          />

          <span
            ref={bagBadgeRef}
            className="absolute -top-1.5 -right-1.5 w-8 h-8 flex items-center justify-center"
          >
            <svg className="absolute inset-0 w-8 h-8 -rotate-90" viewBox="0 0 32 32">
              <circle
                cx="16"
                cy="16"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="2"
              />
              <circle
                ref={ringCircleRef}
                cx="16"
                cy="16"
                r={RING_RADIUS}
                fill="none"
                stroke="#0B5C3C"
                strokeWidth="2.2"
                strokeDasharray={RING_CIRC}
                strokeDashoffset="0"
                strokeLinecap="round"
              />
            </svg>
            <span className="relative w-6 h-6 rounded-full bg-[#D9B15F] text-[#1A1817] text-[11px] font-bold flex items-center justify-center shadow-sm">
              {totalItems}
            </span>
          </span>
        </div>
      </button>
    </div>
  );
}
