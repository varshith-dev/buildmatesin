"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { HeroModules } from "./HeroModules";
import { ArrowRightIcon } from "./Icons";
import TechText from "./TechText";

export function HeroSection() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <section className="relative flex w-full flex-col justify-start overflow-hidden bg-white pb-12 sm:pb-16">
      {/* Full-Bleed Cutting-Mat Hero Canvas */}
      <div className="relative h-[430px] w-full overflow-hidden sm:h-[520px] lg:h-[560px]">
        <Image
          src="/hero-mat.png"
          alt="Teal self-healing cutting mat workbench grid"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center scale-[1.08]"
        />

        {/* Subtle Top Contrast Scrim for crisp white navigation */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-28"
          style={{
            background:
              "linear-gradient(to bottom, rgba(4, 54, 38, 0.62) 0%, rgba(4, 54, 38, 0.2) 60%, rgba(4, 54, 38, 0) 100%)",
          }}
        />

        {/* Hardware Modules */}
        <HeroModules />

          {/* Top Overlay Navigation */}
          <header className="relative z-30 mx-auto grid max-w-6xl grid-cols-2 items-center px-4 pt-4 sm:px-8 sm:pt-6 md:grid-cols-3">
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-6 text-sm font-medium text-white/90 md:flex"
            >
              <Link
                href="/how-it-works"
                className="rounded-full px-3 py-1.5 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                How it works
              </Link>
              <Link
                href="/tracks"
                className="rounded-full px-3 py-1.5 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                Tracks
              </Link>
              <Link
                href="/craft"
                className="rounded-full px-3 py-1.5 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                Craft
              </Link>
            </nav>

            {/* Centered Brand Logo & Wordmark */}
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-full px-1 py-1 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 md:justify-self-center"
            >
              <Image
                src="/logo.jpg"
                alt="BUILDMATES logo"
                width={36}
                height={36}
                className="h-8 w-8 rounded-full bg-white object-cover shadow-sm"
              />
              <span className="text-base font-semibold tracking-[-0.015em] sm:text-lg">
                BUILDMATES
              </span>
            </Link>

            {/* Right Controls */}
            <div className="flex items-center justify-end gap-2">
              <Link
                href="/tracks"
                className="hidden items-center rounded-full px-4 py-2 text-sm font-medium text-white/95 transition-colors hover:bg-white/15 hover:text-white sm:inline-flex"
              >
                Explore
              </Link>
              <Link
                href="/join"
                className="inline-flex min-h-[40px] items-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0B3B28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-5 sm:text-sm"
              >
                Join
              </Link>
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-label="Toggle navigation menu"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:hidden"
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
          </header>

          {/* Mobile Navigation Drawer */}
          {menuOpen ? (
            <nav
              aria-label="Mobile navigation"
              className="relative z-30 mx-4 mt-3 flex flex-col gap-1 rounded-2xl bg-[#072B1E]/95 p-2 text-sm font-medium text-white shadow-lg backdrop-blur-md md:hidden"
            >
              <Link
                href="/how-it-works"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-4 hover:bg-white/10"
              >
                How it works
              </Link>
              <Link
                href="/tracks"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-4 hover:bg-white/10"
              >
                Tracks
              </Link>
              <Link
                href="/craft"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-4 hover:bg-white/10"
              >
                Craft
              </Link>
              <Link
                href="/join"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-4 hover:bg-white/10"
              >
                Join
              </Link>
            </nav>
          ) : null}

        {/* Soft Glass Blur Band melting into white below */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[62%] backdrop-blur-xl sm:backdrop-blur-2xl"
          style={{
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 38%, rgba(0,0,0,0.92) 72%, #000000 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 38%, rgba(0,0,0,0.92) 72%, #000000 100%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[62%]"
          style={{
            background:
              "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 30%, rgba(255,255,255,0.68) 65%, rgba(255,255,255,0.95) 88%, #ffffff 100%)",
          }}
          aria-hidden="true"
        />
      </div>

      {/* Spacious Centered Hero Thesis */}
      <div className="relative z-30 mx-auto -mt-44 max-w-4xl px-5 pb-4 text-center sm:-mt-52 sm:px-8 sm:pb-10 lg:-mt-56">
        <h1 className="sr-only">Your hardware builds need a bench.</h1>
        <div className="mx-auto flex w-full flex-col items-center gap-1 sm:gap-2">
          <div className="h-[54px] w-full sm:h-[76px] lg:h-[88px]">
            <TechText
              text="Your hardware builds"
              fontWeight={500}
              fontSize={62}
              letterSpacing={-0.01}
              color="#102018"
              accentColor="#7f00ff"
              reveal="letter"
              lineStyle="solid"
              strokeWidth={1.25}
              specks={4}
              labels={false}
              intro="none"
              clickKick
              guides={false}
            />
          </div>
          <div className="h-[54px] w-full sm:h-[76px] lg:h-[88px]">
            <TechText
              text="need a bench."
              fontWeight={500}
              fontSize={62}
              letterSpacing={-0.01}
              color="#102018"
              accentColor="#7f00ff"
              reveal="letter"
              lineStyle="solid"
              strokeWidth={1.25}
              specks={4}
              labels={false}
              intro="none"
              clickKick
              guides={false}
            />
          </div>
        </div>

        <p className="mx-auto mt-5 max-w-xl text-[0.9375rem] font-normal leading-[1.75] text-[#3F5248] sm:mt-6 sm:text-[1.0625rem]">
          BUILDMATES connects makers working across Arduino, Raspberry Pi, IoT,
          3D printing, VLSI, electrical, and mechanical systems to share
          schematics, debug together, and ship real prototypes.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:mt-9 sm:flex-row sm:gap-4">
          <Link
            href="/join"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#7f00ff] px-7 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7f00ff] focus-visible:ring-offset-2 sm:h-11 sm:w-auto"
          >
            Join the community
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link
            href="/tracks"
            className="inline-flex h-12 w-full items-center justify-center rounded-full border border-[#DDE6E0] bg-white px-7 text-sm font-semibold text-[#102018] sm:h-11 sm:w-auto"
          >
            Browse build tracks
          </Link>
        </div>
      </div>
    </section>
  );
}
