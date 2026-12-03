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
    <section className="mx-auto flex w-full max-w-lg flex-col px-4 py-12 sm:px-6 sm:py-20">
      <div className="border border-[#DDE6E0] bg-white p-6 shadow-[0_12px_36px_rgba(16,32,24,0.06)] sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/logo.jpg"
            alt="BUILDMATES logo"
            width={80}
            height={80}
            className="h-20 w-20 rounded-full bg-white object-cover shadow-sm"
          />
          <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-[#102018] sm:text-3xl">
            Join BUILDMATES
          </h1>
          <p className="mt-1.5 text-sm text-[#4A5D53]">
            Community of Innovators
          </p>
        </div>

        {submitted ? (
          <div className="mt-6 flex flex-col items-center border border-[#C7EEDC] bg-[#F2FAF6] p-5 text-center">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F7B4F] text-white">
              <CheckIcon className="h-4 w-4" />
            </div>
            <p className="mt-2.5 text-base font-semibold text-[#102018]">
              Request received
            </p>
            <p className="mt-1 text-xs text-[#4A5D53]">
              We&apos;ll reach out to {email} soon.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setEmail("");
              }}
              className="mt-3 text-xs font-medium text-[#0F7B4F] underline underline-offset-4 cursor-pointer"
            >
              Use another email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-3">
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
              className="h-11 w-full rounded-full border border-[#DDE6E0] bg-[#F7FAF8] px-5 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#7f00ff] px-6 text-sm font-semibold text-white cursor-pointer"
            >
              Join community
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </form>
        )}

        {error ? (
          <p role="alert" className="mt-2.5 text-center text-xs text-[#B91C1C]">
            {error}
          </p>
        ) : null}

        <div className="mt-4">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#DDE6E0] bg-white px-4 text-xs font-semibold text-[#102018] transition-colors hover:bg-[#F7FAF8] cursor-pointer"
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
          <div className="mt-7 divide-y divide-[#EDF2EF] border-t border-[#EDF2EF]">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[46px] items-center justify-between py-2 text-sm font-medium text-[#102018] transition-colors hover:text-[#0F7B4F]"
              >
                <span>{item.title}</span>
                <ArrowRightIcon className="h-4 w-4 text-[#687D72] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0F7B4F]" />
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
