import React from "react";

const STEPS = [
  {
    title: "Post your bench problem or build log",
    description:
      "Drop a KiCad schematic, Fusion STL, Verilog module, or Arduino wiring photo. Get concrete review instead of generic advice.",
  },
  {
    title: "Pair up for weekend build sprints",
    description:
      "Team up across disciplines—an embedded firmware dev, a 3D printer owner, and a PCB designer shipping one joint prototype.",
  },
  {
    title: "Publish open files & teardown notes",
    description:
      "Leave behind a verified BOM, Gerber/STEP files, and lessons learned so the community library compounds every week.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-y border-[#DDE6E0] bg-[#F7FAF8] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-[-0.02em] text-[#102018] sm:text-4xl">
            Built for how hardware actually gets made.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#455A4F]">
            No endless theory threads. Just focused bench reviews, cross-domain
            pairing, and shipped revisions.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <div
              key={step.title}
              className="flex flex-col items-center rounded-3xl border border-[#E4ECE7] bg-white p-8 text-center shadow-[0_4px_16px_rgba(16,32,24,0.03)]"
            >
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0B3B28] text-xs font-medium text-white tabular-nums">
                {index + 1}
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-[-0.015em] text-[#102018]">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#455A4F]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
