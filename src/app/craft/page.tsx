import type { Metadata } from "next";
import { BrandCornerLogo } from "@/components/BrandCornerLogo";
import { CraftMarketplace } from "@/components/CraftMarketplace";

export const metadata: Metadata = {
  title: "Craft Marketplace — BUILDMATES",
  description:
    "Buy and sell surplus hardware components, microcontrollers, sensors, and bench tools with fellow makers.",
};

export default function CraftPage() {
  return (
    <main className="min-h-screen bg-white pt-14 text-[#102018] sm:pt-16">
      <BrandCornerLogo />
      <CraftMarketplace />
    </main>
  );
}
