import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandCornerLogo } from "@/components/BrandCornerLogo";
import { JoinSection } from "@/components/JoinSection";

export const metadata: Metadata = {
  title: "Join — BUILDMATES",
  description:
    "Request an invite to join the BUILDMATES hardware builder community.",
};

export default function JoinPage() {
  return (
    <main className="min-h-screen bg-[#F3F8FF] text-[#102018]">
      <BrandCornerLogo />
      <Suspense fallback={null}>
        <JoinSection />
      </Suspense>
    </main>
  );
}
