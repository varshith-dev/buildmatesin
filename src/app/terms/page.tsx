import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Terms of Use — BUILDMATES",
  description:
    "Community guidelines and terms of use for BUILDMATES.",
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#102018]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:px-8 sm:py-20">
        <div className="border-b border-[#E4ECE7] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F7B4F]">
            Legal
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#102018] sm:text-4xl">
            Terms of Use
          </h1>
          <p className="mt-2 text-sm text-[#4A5D53]">
            Last updated: November 30, 2026
          </p>
        </div>

        <div className="mt-8 space-y-8 text-[0.9375rem] leading-[1.7] text-[#32453B] sm:text-base">
          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              1. Community Conduct
            </h2>
            <p className="mt-2">
              BUILDMATES is a collaborative space for hardware, IoT, 3D
              printing, VLSI, electrical, and mechanical builders. Members
              agree to keep feedback constructive, respect intellectual
              property, and follow safe workshop and electrical practices.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              2. Hardware Safety Disclaimer
            </h2>
            <p className="mt-2">
              Schematics, firmware, CAD files, and build notes shared in the
              community are for educational and prototyping reference. Always
              verify voltage ratings, thermal limits, and mechanical clearances
              before powering or operating physical hardware.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              3. Content Ownership
            </h2>
            <p className="mt-2">
              You retain ownership of the designs, schematics, code, and files
              you share. When posting open-source hardware artifacts, clearly
              state your chosen license.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
