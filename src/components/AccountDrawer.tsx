"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, Check, Package, Sparkles, User, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import BrandLogo from "@/components/BrandLogo";

export default function AccountDrawer() {
  const {
    isAccountOpen,
    setIsAccountOpen,
    memberProfile,
    updateMemberProfile,
    orders,
    wishlist,
    setIsWishlistOpen,
    formatPrice,
  } = useStore();

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(memberProfile.name);
  const [emailInput, setEmailInput] = useState(memberProfile.email);
  const [cityInput, setCityInput] = useState(memberProfile.city);

  const backdropRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const editFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!isAccountOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsAccountOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAccountOpen, setIsAccountOpen]);

  useEffect(() => {
    if (!editFormRef.current) return;
    if (editing) {
      gsap.set(editFormRef.current, { display: "block" });
      gsap.fromTo(
        editFormRef.current,
        { height: 0, opacity: 0 },
        { height: "auto", opacity: 1, duration: 0.3, ease: "power3.out" }
      );
    } else {
      gsap.to(editFormRef.current, {
        height: 0,
        opacity: 0,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          if (editFormRef.current) gsap.set(editFormRef.current, { display: "none" });
        },
      });
    }
  }, [editing]);

  useEffect(() => {
    setNameInput(memberProfile.name);
    setEmailInput(memberProfile.email);
    setCityInput(memberProfile.city);
  }, [memberProfile]);

  useEffect(() => {
    if (!backdropRef.current || !drawerRef.current) return;
    if (isAccountOpen) {
      gsap.set(backdropRef.current, { display: "block" });
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.34 });
      gsap.fromTo(
        drawerRef.current,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.46, ease: "power3.out" }
      );
    } else {
      gsap.to(backdropRef.current, {
        opacity: 0,
        duration: 0.28,
        onComplete: () => {
          if (backdropRef.current) gsap.set(backdropRef.current, { display: "none" });
        },
      });
      gsap.to(drawerRef.current, {
        xPercent: 100,
        duration: 0.36,
        ease: "power3.in",
      });
    }
  }, [isAccountOpen]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMemberProfile({
      name: nameInput.trim() || memberProfile.name,
      email: emailInput.trim() || memberProfile.email,
      city: cityInput.trim() || memberProfile.city,
    });
    setEditing(false);
  };

  return (
    <div
      ref={backdropRef}
      style={{ display: "none" }}
      onClick={() => setIsAccountOpen(false)}
      className="fixed inset-0 z-[59] bg-black/40 backdrop-blur-xs"
      aria-hidden={!isAccountOpen}
    >
      <aside
        ref={drawerRef}
        onClick={(e) => e.stopPropagation()}
        className="fixed top-0 right-0 bottom-0 w-full max-w-[440px] bg-[#FAF9F6] shadow-[-24px_0_60px_rgba(0,0,0,0.2)] flex flex-col border-l border-black/10"
      >
        <div className="px-6 py-5 border-b border-black/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-9 w-auto" />
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#1A1817]">
                Client Maison Account
              </h2>
              <p className="text-[11px] text-[#6C6560]">{memberProfile.tier}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAccountOpen(false)}
            aria-label="Close account panel"
            className="w-8 h-8 rounded-full border border-black/12 flex items-center justify-center hover:bg-black/5 hover:rotate-90 transition-all duration-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 panel-scroll space-y-6">
          {/* Member Profile Card */}
          <div className="p-5 rounded-3xl bg-white border border-black/8 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#0B5C3C]">
                  <Sparkles className="w-3 h-3" />
                  <span>Verified Client</span>
                </span>
                <h3 className="font-editorial text-2xl font-semibold text-[#1A1817] mt-1">
                  {memberProfile.name}
                </h3>
                <p className="text-xs text-[#6C6560]">{memberProfile.email}</p>
                <p className="text-[11px] text-[#6C6560] mt-0.5">Residence · {memberProfile.city}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1A1817] underline underline-offset-4 cursor-pointer"
              >
                {editing ? "Cancel" : "Edit"}
              </button>
            </div>

            <form
              ref={editFormRef}
              onSubmit={handleSave}
              style={{ display: "none", overflow: "hidden" }}
              className="space-y-2.5 pt-3 border-t border-black/8"
            >
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Full name"
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF9F6] border border-black/12 text-xs focus:outline-none focus:border-[#0B5C3C]"
                />
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Email"
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF9F6] border border-black/12 text-xs focus:outline-none focus:border-[#0B5C3C]"
                />
                <input
                  type="text"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  placeholder="City"
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF9F6] border border-black/12 text-xs focus:outline-none focus:border-[#0B5C3C]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0B5C3C] text-white text-[10px] font-bold uppercase tracking-[0.18em] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Client Details</span>
                </button>
            </form>

            <div className="pt-3 border-t border-black/8 flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setIsAccountOpen(false);
                  setIsWishlistOpen(true);
                }}
                className="font-semibold text-[#751524] underline underline-offset-4 cursor-pointer"
              >
                Saved Wishlist ({wishlist.length})
              </button>
              <Link
                href="/cart"
                onClick={() => setIsAccountOpen(false)}
                className="font-semibold text-[#0B5C3C] underline underline-offset-4"
              >
                View Bag →
              </Link>
              <Link
                href="/atelier"
                onClick={() => setIsAccountOpen(false)}
                className="font-semibold text-[#1A1817] underline underline-offset-4"
              >
                Bespoke →
              </Link>
            </div>
          </div>

          {/* Order History */}
          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6C6560]">
              Recent Couture Dispatches ({orders.length})
            </p>
            {orders.slice(0, 4).map((ord) => (
              <Link
                key={ord.orderRef}
                href={`/concierge?order=${ord.orderRef}`}
                onClick={() => setIsAccountOpen(false)}
                className="group block p-4 rounded-2xl bg-white border border-black/8 hover:border-[#0B5C3C]/35 transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A1817]">
                    <Package className="w-3.5 h-3.5 text-[#0B5C3C]" />
                    <span>{ord.orderRef}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#0B5C3C]/10 text-[#0B5C3C] text-[10px] font-bold uppercase tracking-wider">
                    {ord.status}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-[#6C6560]">
                  <span>
                    {ord.items.reduce((s, x) => s + x.quantity, 0)} piece(s) · {ord.city}
                  </span>
                  <span className="font-bold text-[#1A1817] group-hover:text-[#0B5C3C] inline-flex items-center gap-1">
                    <span>{formatPrice(ord.total)}</span>
                    <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
