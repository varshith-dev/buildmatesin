import Link from "next/link";
import { ArrowRightIcon } from "@/components/Icons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#102018]">
      <SiteHeader />

      <main
        className="flex flex-1 items-center justify-center bg-[#F3F8FF] px-4 py-16 sm:px-6"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(16, 32, 24, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 32, 24, 0.08) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      >
        <div className="w-full max-w-md border-2 border-[#102018] bg-white shadow-[8px_8px_0px_#102018]">
          <div className="flex items-center justify-between border-b-2 border-[#102018] bg-[#FFE14D] px-4 py-2.5">
            <span className="text-xs font-semibold tracking-wide text-[#102018]">
              buildmates.in/404
            </span>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#102018]">
              <span className="inline-flex h-5 w-5 items-center justify-center border border-[#102018] bg-white">
                —
              </span>
              <span className="inline-flex h-5 w-5 items-center justify-center border border-[#102018] bg-white">
                □
              </span>
              <span className="inline-flex h-5 w-5 items-center justify-center border border-[#102018] bg-[#FF5A79] text-white">
                ×
              </span>
            </div>
          </div>

          <div className="p-6 text-center sm:p-8">
            <span className="inline-block rounded-full border-2 border-[#102018] bg-[#9EFF75] px-5 py-1.5 text-sm font-semibold text-[#102018] shadow-[3px_3px_0px_#102018]">
              404
            </span>

            <h1 className="mt-5 text-2xl font-semibold tracking-[-0.02em] text-[#102018] sm:text-3xl">
              Page not found
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#3F5248]">
              The page you&apos;re looking for doesn&apos;t exist or has been
              moved.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#102018] bg-[#7f00ff] px-5 text-sm font-semibold text-white shadow-[4px_4px_0px_#102018]"
              >
                Back to home
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/craft"
                className="inline-flex h-11 flex-1 items-center justify-center rounded-full border-2 border-[#102018] bg-white px-5 text-sm font-semibold text-[#102018] shadow-[4px_4px_0px_#102018]"
              >
                Browse Craft
              </Link>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
