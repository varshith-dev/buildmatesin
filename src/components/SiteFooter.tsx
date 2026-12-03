import Image from "next/image";
import Link from "next/link";
import React from "react";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[#DDE6E0] bg-white py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-sm text-[#455A4F] sm:flex-row sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold tracking-tight text-[#102018]"
        >
          <Image
            src="/logo.jpg"
            alt="BUILDMATES logo"
            width={28}
            height={28}
            className="h-7 w-7 rounded-full object-cover"
          />
          <span>BUILDMATES</span>
        </Link>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium">
          <Link href="/how-it-works" className="hover:text-[#102018]">
            How it works
          </Link>
          <Link href="/tracks" className="hover:text-[#102018]">
            Tracks
          </Link>
          <Link href="/craft" className="hover:text-[#102018]">
            Craft
          </Link>
          <Link href="/join" className="hover:text-[#102018]">
            Join
          </Link>
          <Link href="/dpdp" className="hover:text-[#102018]">
            DPDP
          </Link>
          <Link href="/privacy-policy" className="hover:text-[#102018]">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-[#102018]">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
