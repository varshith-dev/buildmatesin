import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandCornerLogo } from "@/components/BrandCornerLogo";
import { CraftAccountView } from "@/components/CraftAccountView";

export const metadata: Metadata = {
  title: "Sign in — Craft Marketplace",
  description:
    "Sign in to list hardware components, save items, and contact sellers on BUILDMATES Craft.",
};

export default function CraftLoginPage() {
  return (
    <main className="min-h-screen bg-white pt-14 text-[#102018] sm:pt-16">
      <BrandCornerLogo />
      <Suspense
        fallback={
          <div className="mx-auto max-w-md px-5 py-16 text-sm text-[#455A4F]">
            Loading sign in...
          </div>
        }
      >
        <CraftAccountView />
      </Suspense>
    </main>
  );
}
