import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "DPDP Compliance — BUILDMATES",
  description:
    "Digital Personal Data Protection (DPDP) Act, 2023 notice and data principal rights for BUILDMATES.",
};

export default function DpdpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#102018]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:px-8 sm:py-20">
        <div className="border-b border-[#E4ECE7] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0F7B4F]">
            Compliance
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#102018] sm:text-4xl">
            DPDP Act Notice
          </h1>
          <p className="mt-2 text-sm text-[#4A5D53]">
            Last updated: November 30, 2026
          </p>
        </div>

        <div className="mt-8 space-y-8 text-[0.9375rem] leading-[1.7] text-[#32453B] sm:text-base">
          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              1. Scope and Data Fiduciary
            </h2>
            <p className="mt-2">
              This notice explains how BUILDMATES (&ldquo;we&rdquo;, &ldquo;our&rdquo;,
              &ldquo;us&rdquo;) processes digital personal data in accordance with
              the Digital Personal Data Protection Act, 2023 (DPDP Act) of India.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              2. Personal Data Collected and Purpose
            </h2>
            <p className="mt-2">
              We collect only the personal data you voluntarily provide—such as
              your email address when requesting to join BUILDMATES or
              participating in community tracks (IoT, 3D printing, VLSI,
              electrical, and mechanical engineering). This data is used solely
              to send community invites, coordinate bench sprints, and share
              relevant build updates.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              3. Consent and Withdrawal
            </h2>
            <p className="mt-2">
              Processing is based on your clear, affirmative consent at the time
              you submit your details. You may withdraw your consent at any
              time; withdrawing consent stops future processing without affecting
              prior lawful use.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              4. Rights of Data Principals
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                Right to access information about personal data being processed
                and the purposes of processing.
              </li>
              <li>
                Right to correction, completion, updating, and erasure of
                inaccurate or no-longer-needed personal data.
              </li>
              <li>Right of grievance redressal regarding data handling.</li>
              <li>
                Right to nominate another individual to exercise your rights in
                the event of death or incapacity.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              5. Retention and Security Safeguards
            </h2>
            <p className="mt-2">
              We retain personal data only for as long as necessary to fulfill
              the stated community purpose or as required by applicable law, and
              apply reasonable technical and organizational safeguards against
              unauthorized access or disclosure.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#102018]">
              6. Grievance Redressal
            </h2>
            <p className="mt-2">
              To exercise any of your rights under the DPDP Act or raise a
              grievance, reach out via our{" "}
              <Link
                href="/join"
                className="font-medium text-[#0F7B4F] underline underline-offset-4 hover:text-[#0B3B28]"
              >
                community contact channel
              </Link>{" "}
              or review our{" "}
              <Link
                href="/privacy-policy"
                className="font-medium text-[#0F7B4F] underline underline-offset-4 hover:text-[#0B3B28]"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
