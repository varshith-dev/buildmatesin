import type { Metadata } from "next";
import { BrandCornerLogo } from "@/components/BrandCornerLogo";
import { CraftSellForm } from "@/components/CraftSellForm";

export const metadata: Metadata = {
  title: "Sell Component — Craft Marketplace",
  description:
    "List surplus microcontrollers, sensors, 3D printer parts, or bench tools on Craft Marketplace.",
};

export default function CraftSellPage() {
  return (
    <main className="min-h-screen bg-white pt-14 text-[#102018] sm:pt-16">
      <BrandCornerLogo />
      <CraftSellForm />
    </main>
  );
}
