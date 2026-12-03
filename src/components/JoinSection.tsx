"use client";

import Image from "next/image";
import React, { useState } from "react";
import { ArrowRightIcon, CheckIcon } from "./Icons";

const SOCIAL_LINKS: { title: string; href: string }[] = [];

export function JoinSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Enter a valid email address so we can send your invite.");
      return;
    }
    setError("");
    setSubmitted(true);
  }

  function handleCopyLink() {
    if (typeof window === "undefined") return;
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  }

  return (
    <section
      className="relative flex min-h-[calc(100vh-140px)] w-full items-center justify-center overflow-hidden bg-[#F3F8FF] px-4 py-14 sm:px-6 sm:py-20"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(16, 32, 24, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 32, 24, 0.08) 1px, transparent 1px)",
        backgroundSize: "36px 36px",
      }}
    >
      <div className="relative mx-auto w-full max-w-lg">
        {/* Decorative Neubrutalist Mini-Windows & Stickers */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-4 hidden sm:block"
        >
          <div className="w-24 border-2 border-[#102018] bg-white shadow-[4px_4px_0px_#102018]">
            <div className="flex items-center justify-end gap-1 border-b-2 border-[#102018] bg-[#FFE14D] px-2 py-1 text-[9px] font-bold text-[#102018]">
              <span>—</span>
              <span>□</span>
              <span>×</span>
            </div>
            <div className="flex items-center justify-center py-3">
              <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#FF5A79] stroke-[#102018]" strokeWidth="1.5">
                <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" />
              </svg>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 -right-4 hidden sm:block"
        >
          <div className="border-2 border-[#102018] bg-[#9EFF75] px-4 py-1.5 text-xs font-semibold text-[#102018] shadow-[4px_4px_0px_#102018] rotate-2">
            Hardware Builders
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-7 -left-3 hidden sm:block"
        >
          <div className="border-2 border-[#102018] bg-[#E3B8FF] px-3.5 py-2 shadow-[4px_4px_0px_#102018] -rotate-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#102018]" />
              <span className="h-2 w-2 rounded-full bg-[#102018]" />
              <span className="h-2 w-2 rounded-full bg-[#102018]" />
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-2 hidden sm:block"
        >
          <svg viewBox="0 0 28 28" className="h-8 w-8 fill-[#47E5BC] stroke-[#102018]" strokeWidth="1.75">
            <path d="M5 4l18 9-8 3-3 8z" />
          </svg>
        </div>

        {/* Main Neubrutalist Window Card */}
        <div className="relative border-2 border-[#102018] bg-white shadow-[8px_8px_0px_#102018]">
          {/* Window Title Bar */}
          <div className="flex items-center justify-between border-b-2 border-[#102018] bg-[#FFE14D] px-4 py-2.5">
            <span className="text-xs font-semibold tracking-wide text-[#102018]">
              buildmates.in/join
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

          <div className="p-6 sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="rounded-full border-2 border-[#102018] bg-white p-1 shadow-[3px_3px_0px_#102018]">
                <Image
                  src="/logo.jpg"
                  alt="BUILDMATES logo"
                  width={76}
                  height={76}
                  className="h-[72px] w-[72px] rounded-full object-cover"
                />
              </div>

              <h1 className="mt-5 inline-block rounded-full border-2 border-[#102018] bg-[#9EFF75] px-6 py-2 text-2xl font-semibold tracking-[-0.02em] text-[#102018] shadow-[4px_4px_0px_#102018] sm:text-3xl">
                Join BUILDMATES
              </h1>
              <p className="mt-3 text-sm font-medium text-[#3F5248]">
                Community of Innovators
              </p>
            </div>

            {submitted ? (
              <div className="mt-6 flex flex-col items-center border-2 border-[#102018] bg-[#EEF6F1] p-5 text-center shadow-[4px_4px_0px_#102018]">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#102018] bg-[#47E5BC] text-[#102018]">
                  <CheckIcon className="h-4 w-4" />
                </div>
                <p className="mt-2.5 text-base font-semibold text-[#102018]">
                  Request received
                </p>
                <p className="mt-1 text-xs text-[#3F5248]">
                  We&apos;ll reach out to {email} soon.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setEmail("");
                  }}
                  className="mt-3 text-xs font-semibold text-[#102018] underline underline-offset-4 cursor-pointer"
                >
                  Use another email
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-3">
                <label htmlFor="builder-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="builder-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@hardwarelab.org"
                  className="h-12 w-full rounded-full border-2 border-[#102018] bg-[#F7FAF8] px-5 text-sm font-medium text-[#102018] placeholder:text-[#687D72] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-[#102018] bg-[#7f00ff] px-6 text-sm font-semibold text-white cursor-pointer"
                >
                  Join community
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </form>
            )}

            {error ? (
              <p role="alert" className="mt-2.5 text-center text-xs font-medium text-[#B91C1C]">
                {error}
              </p>
            ) : null}

            <div className="mt-4">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border-2 border-[#102018] bg-white px-4 text-xs font-semibold text-[#102018] shadow-[3px_3px_0px_#102018] cursor-pointer"
              >
                {copied ? (
                  <>
                    <CheckIcon className="h-3.5 w-3.5 text-[#0F7B4F]" />
                    Copied
                  </>
                ) : (
                  "Refer"
                )}
              </button>
            </div>

            {SOCIAL_LINKS.length > 0 ? (
              <div className="mt-7 space-y-2.5 border-t-2 border-[#102018] pt-5">
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[46px] items-center justify-between border-2 border-[#102018] bg-[#F7FAF8] px-4 py-2 text-sm font-semibold text-[#102018] shadow-[3px_3px_0px_#102018]"
                  >
                    <span>{item.title}</span>
                    <ArrowRightIcon className="h-4 w-4 text-[#102018]" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
