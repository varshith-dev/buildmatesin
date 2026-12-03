import Link from "next/link";
import React from "react";
import Grainient from "./Grainient";
import { ArrowRightIcon } from "./Icons";

export function LandingCtaBand() {
  return (
    <section className="relative overflow-hidden border-t border-[#E4ECE7] bg-[#F2FAF6] py-16 sm:py-24">
      <Grainient
        colors={["#F7FCF9", "#DCF5EA", "#B8ECD3", "#7CD6AE"]}
        angle={60}
        flow={0.7}
        silk={0.3}
        grainAmount={0.05}
        speed={0.7}
        className="!absolute inset-0"
      />
      <div className="relative z-10 mx-auto max-w-3xl px-5 text-center sm:px-8">
        <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#102018] sm:text-4xl">
          Ready to build with people who ship hardware?
        </h2>
        <p className="mx-auto mt-3.5 max-w-xl text-base leading-relaxed text-[#364A3F]">
          Request an early-builder invite or explore the five engineering tracks
          across IoT, 3D printing, VLSI, electrical, and mechanical systems.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href="/join"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-[#102018] bg-[#7f00ff] px-8 text-sm font-semibold text-white shadow-[4px_4px_0px_#102018] sm:w-auto"
          >
            Request an invite
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link
            href="/craft"
            className="inline-flex h-12 w-full items-center justify-center rounded-full border-2 border-[#102018] bg-white px-7 text-sm font-semibold text-[#102018] shadow-[4px_4px_0px_#102018] sm:w-auto"
          >
            Browse Craft
          </Link>
        </div>
      </div>
    </section>
  );
}
