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
    <header className="border-b border-[#E4ECE7] bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 items-center px-4 py-4 sm:px-8 sm:py-5 md:grid-cols-3">
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 text-sm font-medium md:flex"
        >
          <Link
            href="/how-it-works"
            className={`rounded-full px-3.5 py-1.5 transition-colors ${
              active === "how-it-works"
                ? "bg-[#EEF6F1] text-[#0B3B28]"
                : "text-[#4A5D53] hover:bg-[#F5F8F6] hover:text-[#102018]"
            }`}
          >
            How it works
          </Link>
          <Link
            href="/tracks"
            className={`rounded-full px-3.5 py-1.5 transition-colors ${
              active === "tracks"
                ? "bg-[#EEF6F1] text-[#0B3B28]"
                : "text-[#4A5D53] hover:bg-[#F5F8F6] hover:text-[#102018]"
            }`}
          >
            Tracks
          </Link>
          <Link
            href="/craft"
            className={`rounded-full px-3.5 py-1.5 transition-colors ${
              active === "craft"
                ? "bg-[#EEF6F1] text-[#0B3B28]"
                : "text-[#4A5D53] hover:bg-[#F5F8F6] hover:text-[#102018]"
            }`}
          >
            Craft
          </Link>
        </nav>

        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-full px-1 py-1 text-[#102018] md:justify-self-center"
        >
          <Image
            src="/logo.jpg"
            alt="BUILDMATES logo"
            width={36}
            height={36}
            className="h-8 w-8 rounded-full object-cover"
          />
          <span className="text-base font-semibold tracking-[-0.015em] sm:text-lg">
            BUILDMATES
          </span>
        </Link>

        <div className="flex items-center justify-end gap-2">
          <Link
            href="/tracks"
            className="hidden items-center rounded-full px-4 py-2 text-sm font-medium text-[#4A5D53] transition-colors hover:bg-[#F5F8F6] hover:text-[#102018] sm:inline-flex"
          >
            Explore
          </Link>
          <Link
            href="/join"
            className="inline-flex min-h-[40px] items-center rounded-full bg-[#7f00ff] px-4 py-2 text-xs font-semibold text-white sm:px-5 sm:text-sm"
          >
            Join
          </Link>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DDE6E0] text-[#102018] transition-colors hover:bg-[#F5F8F6] md:hidden"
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
            href="/how-it-works"
            onClick={() => setMenuOpen(false)}
            className={`flex min-h-[44px] items-center rounded-xl px-3 ${
              active === "how-it-works"
                ? "bg-[#EEF6F1] text-[#0B3B28]"
                : "text-[#234535]"
            }`}
          >
            How it works
          </Link>
          <Link
            href="/tracks"
            onClick={() => setMenuOpen(false)}
            className={`flex min-h-[44px] items-center rounded-xl px-3 ${
              active === "tracks"
                ? "bg-[#EEF6F1] text-[#0B3B28]"
                : "text-[#234535]"
            }`}
          >
            Tracks
          </Link>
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
