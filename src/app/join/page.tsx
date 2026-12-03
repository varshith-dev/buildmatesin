import type { Metadata } from "next";
import { JoinSection } from "@/components/JoinSection";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Join — BUILDMATES",
  description:
    "Request an invite to join the BUILDMATES hardware builder community.",
};

export default function JoinPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#102018]">
      <SiteHeader active="join" />
      <main className="flex-1">
        <JoinSection />
      </main>
      <SiteFooter />
    </div>
  );
}
