import type { Metadata } from "next";
import { Suspense } from "react";
import { CraftAccountView } from "@/components/CraftAccountView";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Sign in — Craft Marketplace",
  description:
    "Sign in to list hardware components, save items, and contact sellers on BUILDMATES Craft.",
};

export default function CraftLoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#102018]">
      <SiteHeader active="craft" />
      <main className="flex-1">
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
      <SiteFooter />
    </div>
  );
}
