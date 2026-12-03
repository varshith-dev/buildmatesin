"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { HeroModules } from "./HeroModules";
import { ArrowRightIcon } from "./Icons";
import { SiteHeader } from "./SiteHeader";
import TechText from "./TechText";

export function HeroSection() {
  return (
    <section className="relative flex w-full flex-col justify-start overflow-hidden bg-white pb-6 sm:pb-8">
      <SiteHeader />

      {/* Curved Cutting-Mat Hero Card */}
      <div className="mx-auto mt-4 w-full max-w-[1520px] px-2 sm:mt-6 sm:px-4">
        <div className="relative flex min-h-[420px] w-full items-center justify-center overflow-hidden rounded-3xl bg-[#0B7C54] px-4 py-12 sm:min-h-[500px] sm:rounded-[32px] lg:min-h-[540px]">
          <Image
            src="/hero-mat.png"
            alt="Teal self-healing cutting mat workbench grid"
            fill
            priority
            sizes="(max-width: 1520px) 100vw, 1520px"
            className="scale-[1.22] object-cover object-center"
          />

          {/* Subtle center contrast tint for white headline readability */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 58% 62% at 50% 50%, rgba(4, 48, 33, 0.38) 0%, rgba(4, 48, 33, 0) 100%)",
            }}
            aria-hidden="true"
          />

          {/* Hardware Modules */}
          <HeroModules />

          {/* Centered White Hero Thesis & CTAs */}
          <div className="relative z-30 mx-auto max-w-4xl text-center">
            <h1 className="sr-only">Your hardware builds need a bench.</h1>
            <div className="mx-auto flex w-full flex-col items-center gap-1 sm:gap-2">
              <div className="h-[54px] w-full sm:h-[76px] lg:h-[88px]">
                <TechText
                  text="Your hardware builds"
                  fontWeight={500}
                  fontSize={62}
                  letterSpacing={-0.01}
                  color="#ffffff"
                  accentColor="#9EFF75"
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
                  color="#ffffff"
                  accentColor="#9EFF75"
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

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row sm:gap-4">
              <Link
                href="/join"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-[#102018] bg-[#7f00ff] px-7 text-sm font-semibold text-white shadow-[4px_4px_0px_#102018] sm:h-11 sm:w-auto"
              >
                Join the community
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/craft"
                className="inline-flex h-12 w-full items-center justify-center rounded-full border-2 border-[#102018] bg-white px-7 text-sm font-semibold text-[#102018] shadow-[4px_4px_0px_#102018] sm:h-11 sm:w-auto"
              >
                Browse Craft
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
