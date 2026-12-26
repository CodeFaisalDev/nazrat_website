"use client";

import React from "react";

interface BrandLogoProps {
  className?: string;
  alt?: string;
  halo?: "none" | "cream";
}

/** Official NAZARAT crowned emerald-and-gold arch crest emblem. */
export default function BrandLogo({
  className = "h-8 w-auto",
  alt = "NAZARAT Crest",
  halo = "none",
}: BrandLogoProps) {
  const img = (
    <img
      src="/assets/logo.png"
      alt={alt}
      draggable={false}
      className={`object-contain select-none shrink-0 ${className}`}
    />
  );

  if (halo === "cream") {
    return (
      <span className="inline-flex items-center justify-center rounded-xl bg-[#FAF9F6] px-1.5 py-1 shadow-xs border border-[#D9B15F]/40 shrink-0">
        {img}
      </span>
    );
  }

  return img;
}
