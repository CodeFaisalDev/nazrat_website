"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import CartDrawer from "@/components/CartDrawer";
import WishlistDrawer from "@/components/WishlistDrawer";
import AccountDrawer from "@/components/AccountDrawer";
import BagTransferOverlay from "@/components/BagTransferOverlay";
import SiteIntroOverlay from "@/components/SiteIntroOverlay";

export default function StorefrontShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isProductShowcaseRoute = pathname?.startsWith("/dresses/");

  return (
    <div className="min-h-screen flex flex-col">
      <SiteIntroOverlay />
      {!isProductShowcaseRoute && <Navbar />}
      <div className="flex-1 w-full">{children}</div>
      {!isProductShowcaseRoute && <FooterSection />}
      <WishlistDrawer />
      <AccountDrawer />
      <CartDrawer />
      <BagTransferOverlay />
    </div>
  );
}
