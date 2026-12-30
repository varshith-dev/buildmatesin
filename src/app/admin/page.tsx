import "./controls.css"
import type { Metadata } from "next";
import { AdminConsoleView } from "@/components/AdminConsoleView";
import { BrandCornerLogo } from "@/components/BrandCornerLogo";

export const metadata: Metadata = {
  title: "Admin — BUILDMATES",
  description: "Internal analytics, moderation, and exports for BUILDMATES.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <main className="bm-admin min-h-screen bg-[#F5F8F6] text-[#102018]">
      <BrandCornerLogo />
      <AdminConsoleView />
    </main>
  );
}
