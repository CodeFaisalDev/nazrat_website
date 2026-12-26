import type { Metadata } from "next";
import CartPageClient from "@/components/CartPageClient";

export const metadata: Metadata = {
  title: "Shopping Bag | NAZARAT Luxury Couture",
  description:
    "Review your selected Nazarat handcrafted couture ensembles, tailor quantities, and unlock your 50% first-purchase privilege.",
};

export default function CartPage() {
  return <CartPageClient />;
}
