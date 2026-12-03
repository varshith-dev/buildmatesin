import Image from "next/image";
import React from "react";

interface CommunityLead {
  id: string;
  name: string;
  designation: string;
  company: string;
  frameBg: string;
  innerBg: string;
  initials: string;
  photoSrc?: string;
}

const COMMUNITY_LEADS: CommunityLead[] = [
  {
    id: "lead-1",
    name: "Founding Lead — IoT",
    designation: "Embedded Systems Lead",
    company: "Partner Lab",
    frameBg: "#DCF5EA",
    innerBg: "#C7ECD9",
    initials: "01",
  },
  {
    id: "lead-2",
    name: "Founding Lead — CAD",
    designation: "Mechanical & 3D Print Lead",
    company: "Partner Studio",
    frameBg: "#FFE8DC",
    innerBg: "#FFD7C2",
    initials: "02",
  },
  {
    id: "lead-3",
    name: "Founding Lead — VLSI",
    designation: "Silicon & RTL Verification",
    company: "Partner Foundry",
    frameBg: "#E3EEFF",
    innerBg: "#CEE0FF",
    initials: "03",
  },
  {
    id: "lead-4",
    name: "Founding Lead — PCB",
    designation: "Electrical & Robotics Lead",
    company: "Partner Works",
    frameBg: "#ECE9FF",
    innerBg: "#DCD6FF",
    initials: "04",
  },
];

export function MembersBehindSection() {
  return (
    <section className="border-t border-[#E8EFEA] bg-white py-14 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#102018] sm:text-4xl">
            Members behind BUILDMATES.
          </h2>
          <p className="mt-3 text-[0.9375rem] font-normal leading-relaxed text-[#4A5D53] sm:mt-3.5 sm:text-base">
            Builders, engineers, and lab leads helping run bench reviews,
            weekend sprints, and open hardware teardowns.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:mt-14 sm:gap-7 lg:grid-cols-4">
          {COMMUNITY_LEADS.map((lead) => (
            <article key={lead.id} className="group flex flex-col">
              {/* Sharp-Cornered Framed Portrait Container */}
              <div
                className="p-2.5 transition-transform duration-300 group-hover:-translate-y-1 sm:p-4"
                style={{ backgroundColor: lead.frameBg }}
              >
                <div
                  className="relative flex aspect-square w-full items-center justify-center overflow-hidden sm:aspect-[4/4.6]"
                  style={{ backgroundColor: lead.innerBg }}
                >
                  {lead.photoSrc ? (
                    <Image
                      src={lead.photoSrc}
                      alt={lead.name}
                      fill
                      sizes="(max-width: 640px) 44vw, (max-width: 1024px) 45vw, 260px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-[#1B3A2C]/70 sm:gap-2">
                      <svg
                        viewBox="0 0 48 48"
                        fill="none"
                        className="h-9 w-9 sm:h-12 sm:w-12"
                        aria-hidden="true"
                      >
                        <circle
                          cx="24"
                          cy="18"
                          r="7.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M11 39c1.8-6.5 7.2-10 13-10s11.2 3.5 13 10"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="text-[10px] font-medium uppercase tracking-[0.08em] sm:text-[11px]">
                        Portrait {lead.initials}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Lead Name, Designation & Company */}
              <div className="mt-3 sm:mt-4">
                <h3 className="text-sm font-semibold tracking-[-0.015em] text-[#102018] sm:text-base">
                  {lead.name}
                </h3>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#4A5D53] sm:mt-1 sm:text-xs">
                  {lead.designation} · {lead.company}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
