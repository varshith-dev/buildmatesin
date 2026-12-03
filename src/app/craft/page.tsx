import type { Metadata } from "next";
import { CraftMarketplace } from "@/components/CraftMarketplace";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Craft Marketplace — BUILDMATES",
  description:
    "Buy and sell surplus hardware components, microcontrollers, sensors, and bench tools with fellow makers.",
};

export default function CraftPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#102018]">
      <SiteHeader active="craft" />
      <main className="flex-1">
        <CraftMarketplace />
      </main>
      <SiteFooter />
    </div>
  );
}
