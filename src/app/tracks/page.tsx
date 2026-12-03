import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TracksWorkbench } from "@/components/TracksWorkbench";

export const metadata: Metadata = {
  title: "Tracks — BUILDMATES",
  description:
    "Explore BUILDMATES engineering tracks: IoT & Embedded, 3D Printing & CAD, VLSI & FPGA, Electrical & PCB, and Mechanical & Robotics.",
};

export default function TracksPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#102018]">
      <SiteHeader active="tracks" />
      <main className="flex-1">
        <TracksWorkbench />
      </main>
      <SiteFooter />
    </div>
  );
}
