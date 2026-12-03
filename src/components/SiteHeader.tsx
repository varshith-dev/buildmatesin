"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";

interface SiteHeaderProps {
  active?: "how-it-works" | "tracks" | "craft" | "join";
}

export function SiteHeader({ active }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b-2 border-[#102018] bg-[#FFE14D]">
      <div className="mx-auto grid max-w-6xl grid-cols-2 items-center px-4 py-3.5 sm:px-8 sm:py-4 md:grid-cols-3">
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 text-sm font-medium md:flex"
        >
          <Link
            href="/craft"
            className={`rounded-full border-2 border-[#102018] px-4 py-1.5 text-sm font-semibold text-[#102018] shadow-[3px_3px_0px_#102018] ${
              active === "craft" ? "bg-[#9EFF75]" : "bg-white"
            }`}
          >
            Craft
          </Link>
        </nav>

        <Link
          href="/"
          className="flex items-center gap-2.5 justify-self-start rounded-full border-2 border-[#102018] bg-white px-3.5 py-1 text-[#102018] shadow-[3px_3px_0px_#102018] md:justify-self-center"
        >
          <Image
            src="/logo.jpg"
            alt="BUILDMATES logo"
            width={32}
            height={32}
            className="h-7 w-7 rounded-full object-cover"
          />
          <span className="text-sm font-semibold tracking-[-0.015em] sm:text-base">
            BUILDMATES
          </span>
        </Link>

        <div className="flex items-center justify-end gap-2">
          <Link
            href="/join"
            className="inline-flex min-h-[40px] items-center rounded-full border-2 border-[#102018] bg-[#7f00ff] px-4 py-2 text-xs font-semibold text-white shadow-[3px_3px_0px_#102018] sm:px-5 sm:text-sm"
          >
            Join
          </Link>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#102018] bg-white text-[#102018] shadow-[3px_3px_0px_#102018] md:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col gap-1 border-t border-[#E4ECE7] bg-[#F7FAF8] px-4 py-3 text-sm font-medium md:hidden"
        >
          <Link
            href="/craft"
            onClick={() => setMenuOpen(false)}
            className={`flex min-h-[44px] items-center rounded-xl px-3 ${
              active === "craft"
                ? "bg-[#EEF6F1] text-[#0B3B28]"
                : "text-[#234535]"
            }`}
          >
            Craft
          </Link>
          <Link
            href="/join"
            onClick={() => setMenuOpen(false)}
            className={`flex min-h-[44px] items-center rounded-xl px-3 ${
              active === "join"
                ? "bg-[#EEF6F1] text-[#0B3B28]"
                : "text-[#234535]"
            }`}
          >
            Join
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
