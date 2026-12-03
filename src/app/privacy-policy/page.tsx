import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Privacy Policy — BUILDMATES",
  description:
    "How BUILDMATES collects, uses, and protects your information.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#102018]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:px-8 sm:py-20">
        <div className="border-b border-[#E4ECE7] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F7B4F]">
            Legal
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#102018] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-[#4A5D53]">
            Last updated: November 30, 2026
          </p>
        </div>

        <div className="mt-8 space-y-8 text-[0.9375rem] leading-[1.7] text-[#32453B] sm:text-base">
          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you request an invite or participate in BUILDMATES, we may
              collect information you provide directly, such as your email
              address and preferred hardware track. We do not collect sensitive
              financial or biometric data on this site.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              2. How We Use Information
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>To deliver community invitations and onboarding updates.</li>
              <li>
                To organize hardware build sprints, schematic reviews, and
                community sessions.
              </li>
              <li>To maintain site reliability, security, and abuse prevention.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              3. Data Sharing and Third Parties
            </h2>
            <p className="mt-2">
              We do not sell, rent, or trade your personal information to
              advertisers or data brokers. Data is shared only with essential
              infrastructure providers needed to host and operate BUILDMATES,
              or when required by applicable law.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              4. Retention and Security
            </h2>
            <p className="mt-2">
              We keep personal data only for as long as needed for community
              operations and delete or anonymize it upon request once no longer
              required.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              5. Your Choices and Rights
            </h2>
            <p className="mt-2">
              You can request access to, correction of, or deletion of your
              submitted details at any time. For users in India, please also
              review our{" "}
              <Link
                href="/dpdp"
                className="font-medium text-[#0F7B4F] underline underline-offset-4 hover:text-[#0B3B28]"
              >
                DPDP Act Notice
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              6. Policy Updates
            </h2>
            <p className="mt-2">
              We may update this Privacy Policy as BUILDMATES grows. Any
              changes will be reflected on this page with an updated revision
              date.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
