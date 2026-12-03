"use client";

import Image, { type StaticImageData } from "next/image";
import React from "react";
import haripavanImg from "../../images/haripavanhr (2).png";
import likhithImg from "../../images/likith (2).png";
import prudhviImg from "../../images/prudvin8n (2).png";
import referralCommunityLogo from "../../images/Referral Community Logo (2) (2).png";
import saipremImg from "../../images/saiprem (2).png";
import varshithImg from "../../images/varshith (2).png";
import Grainient from "./Grainient";

interface MemberRole {
  title: string;
  org: string;
  logoSrc?: string | StaticImageData;
}

interface CommunityMember {
  id: string;
  name: string;
  linkedin: string;
  initials: string;
  palette: string[];
  roles: MemberRole[];
  photoSrc?: string | StaticImageData;
}

const COMMUNITY_INITIATORS: CommunityMember[] = [
  {
    id: "sai-prem-tammana",
    name: "V M Sai Prem Tammana",
    linkedin: "https://www.linkedin.com/in/saipremtammana/",
    initials: "SP",
    palette: ["#F4FCF8", "#DCF5EA", "#A8E9CA", "#5CCFA0"],
    photoSrc: saipremImg,
    roles: [
      {
        title: "Senior Silicon AI ML CAD Engineer",
        org: "AMD",
      },
      {
        title: "Founder",
        org: "BUILDMATES",
        logoSrc: "/logo.jpg",
      },
    ],
  },
  {
    id: "hari-pavan",
    name: "Hari Pavan",
    linkedin: "https://www.linkedin.com/in/hrharipavan/",
    initials: "HP",
    palette: ["#FFF7F3", "#FFE8DC", "#FFC7AB", "#F59365"],
    photoSrc: haripavanImg,
    roles: [
      {
        title: "Manager – HR Business Partnering & Talent Acquisition",
        org: "ANAROCK",
      },
    ],
  },
];

const COMMUNITY_SUPPORTERS: CommunityMember[] = [
  {
    id: "prudhvi-narayana-b",
    name: "Prudhvi Narayana B",
    linkedin:
      "https://www.linkedin.com/in/prudhvi-narayana-bandaru-%F0%9F%87%AE%F0%9F%87%B3-5966b5224/",
    initials: "PN",
    palette: ["#F8FFF2", "#E6FFD6", "#C2FA9E", "#8AE85C"],
    photoSrc: prudhviImg,
    roles: [
      {
        title: "Machine Learning Engineer (Applied Research)",
        org: "Tata Consultancy Services · Hyderabad",
      },
      {
        title: "n8n Ambassador",
        org: "Hyderabad",
        logoSrc:
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/N8n-logo-new.svg/3840px-N8n-logo-new.svg.png",
      },
    ],
  },
  {
    id: "likhith-jakka",
    name: "Likhith Jakka",
    linkedin: "https://www.linkedin.com/in/likhithjakka/",
    initials: "LJ",
    palette: ["#F5F9FF", "#E3EEFF", "#B5D2FF", "#6BA3FA"],
    photoSrc: likhithImg,
    roles: [
      {
        title: "Software Engineer II",
        org: "ArcelorMittal Global Business & Technologies",
      },
      {
        title: "Founder",
        org: "Referral Community",
        logoSrc: referralCommunityLogo,
      },
    ],
  },
  {
    id: "paladugu-varshith-chowdary",
    name: "Paladugu Varshith Chowdary",
    linkedin: "https://www.linkedin.com/in/varshith-code/",
    initials: "PV",
    palette: ["#F8F7FF", "#ECE9FF", "#CCC4FF", "#9487F5"],
    photoSrc: varshithImg,
    roles: [
      {
        title: "Founder",
        org: "HACKWAYS",
      },
    ],
  },
];

function LinkedInIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function MemberCard({ member }: { member: CommunityMember }) {
  return (
    <a
      href={member.linkedin}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col border border-[#DDE6E0] bg-white transition-colors hover:border-[#102018]"
    >
      {/* Portrait Card Header */}
      <div className="relative flex aspect-[4/4.2] w-full items-center justify-center overflow-hidden border-b border-[#DDE6E0]">
        <div className="pointer-events-none absolute inset-0">
          <Grainient
            colors={member.palette}
            angle={55}
            flow={0.8}
            silk={0.35}
            grainAmount={0.08}
            interactive={false}
            intro={false}
          />
        </div>
        {member.photoSrc ? (
          <Image
            src={member.photoSrc}
            alt={member.name}
            fill
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 44vw, 240px"
            className="relative z-10 object-cover object-top"
          />
        ) : (
          <span className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#102018] bg-white text-lg font-semibold tracking-tight text-[#102018] shadow-[3px_3px_0px_#102018]">
            {member.initials}
          </span>
        )}
      </div>

      {/* Member Name, Experience & LinkedIn */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h4 className="text-xs font-semibold leading-snug tracking-[-0.015em] text-[#102018] sm:text-base">
          {member.name}
        </h4>

        <div className="mt-2 space-y-2.5 sm:mt-2.5 sm:space-y-3">
          {member.roles.map((role) => (
            <div key={`${role.title}-${role.org}`} className="space-y-1.5">
              {role.logoSrc ? (
                <Image
                  src={role.logoSrc}
                  alt={role.org}
                  width={120}
                  height={36}
                  className="h-5 w-auto object-contain object-left sm:h-6"
                />
              ) : null}
              <div>
                <p className="text-[11px] font-medium leading-snug text-[#102018] sm:text-xs">
                  {role.title}
                </p>
                <p className="text-[10px] leading-snug text-[#4A5D53] sm:text-[11px]">
                  {role.org}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-auto pt-3 sm:pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE6E0] bg-[#F7FAF8] px-2.5 py-1 text-[11px] font-medium text-[#102018] group-hover:border-[#102018] sm:px-3 sm:py-1.5 sm:text-xs">
            <LinkedInIcon />
            LinkedIn
          </span>
        </div>
      </div>
    </a>
  );
}

export function MembersBehindSection() {
  return (
    <section className="border-t border-[#E8EFEA] bg-white py-14 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#102018] sm:text-4xl">
            Members behind BUILDMATES.
          </h2>
          <p className="mt-3 text-[0.9375rem] font-normal leading-relaxed text-[#4A5D53] sm:mt-3.5 sm:text-base">
            Engineers, researchers, and community builders shaping BUILDMATES
            across silicon, AI, software, and hardware.
          </p>
        </div>

        <div className="mt-10 sm:mt-14">
          <h3 className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#0F7B4F]">
            Community Initiators
          </h3>
          <div className="mx-auto mt-4 grid max-w-xl grid-cols-2 gap-3 sm:gap-5">
            {COMMUNITY_INITIATORS.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </div>
        </div>

        <div className="mt-10 sm:mt-12">
          <h3 className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5D53]">
            Community Supporters
          </h3>
          <div className="mx-auto mt-4 grid max-w-4xl grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {COMMUNITY_SUPPORTERS.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
