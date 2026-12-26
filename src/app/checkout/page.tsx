import type { Metadata } from "next";
import CheckoutPageClient from "@/components/CheckoutPageClient";

export const metadata: Metadata = {
  title: "Couture Checkout | NAZARAT Luxury Couture",
  description:
    "Complete your insured Nazarat dispatch with complimentary muslin seal and signature emerald carry packaging.",
};

export default function CheckoutPage() {
  return <CheckoutPageClient />;
}
