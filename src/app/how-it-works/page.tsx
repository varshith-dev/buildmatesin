import type { Metadata } from "next";
import { HowItWorks } from "@/components/HowItWorks";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "How It Works — BUILDMATES",
  description:
    "How hardware builders collaborate across schematics, weekend bench sprints, and open hardware teardowns.",
};

export default function HowItWorksPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#102018]">
      <SiteHeader active="how-it-works" />
      <main className="flex-1">
        <HowItWorks />
      </main>
      <SiteFooter />
    </div>
  );
}
