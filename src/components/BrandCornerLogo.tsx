import Image from "next/image";
import Link from "next/link";
import React from "react";

export function BrandCornerLogo() {
  return (
    <div className="pointer-events-none fixed top-4 left-4 z-40 sm:top-6 sm:left-6">
      <Link
        href="/"
        className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border-2 border-[#102018] bg-white px-3.5 py-1 text-[#102018] shadow-[3px_3px_0px_#102018]"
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
    </div>
  );
}
