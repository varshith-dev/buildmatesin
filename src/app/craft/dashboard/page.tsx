import type { Metadata } from "next";
import { BrandCornerLogo } from "@/components/BrandCornerLogo";
import { CraftSellerDashboard } from "@/components/CraftSellerDashboard";

export const metadata: Metadata = {
  title: "Seller Dashboard — Craft Marketplace",
  description:
    "Manage your listed hardware components and view buyer inquiries.",
};

export default function CraftDashboardPage() {
  return (
    <main className="min-h-screen bg-white text-[#102018]">
      <BrandCornerLogo />
      <CraftSellerDashboard />
    </main>
  );
}
