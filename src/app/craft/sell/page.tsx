import type { Metadata } from "next";
import { CraftSellForm } from "@/components/CraftSellForm";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Sell Component — Craft Marketplace",
  description:
    "List surplus microcontrollers, sensors, 3D printer parts, or bench tools on Craft Marketplace.",
};

export default function CraftSellPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#102018]">
      <SiteHeader active="craft" />
      <main className="flex-1">
        <CraftSellForm />
      </main>
      <SiteFooter />
    </div>
  );
}
