"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import {
  getPendingReferralCode,
  normalizeReferralCode,
  setPendingReferralCode,
  useCraftStore,
  type ReferralSummary,
} from "@/lib/useCraftStore";
import referralCommunityLogo from "../../images/Referral Community Logo (2) (2).png";
import { ArrowRightIcon, CheckIcon } from "./Icons";

type SocialPlatform = "whatsapp" | "linkedin" | "instagram" | "x";

interface SocialLinkItem {
  title: string;
  href: string;
  platform: SocialPlatform;
}

const BUILDMATES_SOCIALS: SocialLinkItem[] = [
  {
    title: "WhatsApp Community",
    href: "https://chat.whatsapp.com/EpYHRdOFLlX1oXE9IzyFnt",
    platform: "whatsapp",
  },
  {
    title: "LinkedIn",
    href: "https://www.linkedin.com/company/buildmates_in/",
    platform: "linkedin",
  },
  {
    title: "Instagram",
    href: "https://www.instagram.com/buildmates.hq",
    platform: "instagram",
  },
  {
    title: "X (Twitter)",
    href: "https://x.com/Buildmates_in",
    platform: "x",
  },
];

const REFERRAL_SOCIALS: SocialLinkItem[] = [
  {
    title: "LinkedIn",
    href: "https://www.linkedin.com/company/referralcommunity/",
    platform: "linkedin",
  },
  {
    title: "Instagram",
    href: "https://www.instagram.com/referralcommunity",
    platform: "instagram",
  },
];

function PlatformLogo({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case "whatsapp":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#25D366" aria-hidden="true">
          <path d="M12.04 2a9.9 9.9 0 0 0-8.52 14.95L2 22l5.2-1.36A9.92 9.92 0 1 0 12.04 2Zm5.78 14.08c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.12-1.91-.11-.44-.14-1-.33-1.72-.64-3.02-1.3-4.99-4.35-5.14-4.55-.15-.2-1.22-1.63-1.22-3.11 0-1.48.77-2.2 1.05-2.5.27-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.26.62.88 2.14.95 2.3.08.16.13.35.02.56-.1.2-.16.33-.31.5-.15.18-.32.4-.46.53-.15.15-.31.32-.13.62.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.68-.15.27.1 1.75.83 2.05.98.3.15.5.22.58.35.07.12.07.72-.17 1.4Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#0A66C2" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#E4405F" aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#102018" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
  }
}

export function JoinSection() {
  const searchParams = useSearchParams();
  const { user, getGoogleAuthUrl, fetchReferrals } = useCraftStore();
  const [copied, setCopied] = useState(false);
  const [needsSignInHint, setNeedsSignInHint] = useState(false);
  const [referralSummary, setReferralSummary] = useState<ReferralSummary | null>(
    null
  );
  const [refreshing, setRefreshing] = useState(false);

  const urlRefCode = normalizeReferralCode(searchParams.get("ref"));
  const activePendingRef = urlRefCode || getPendingReferralCode();

  useEffect(() => {
    if (urlRefCode) {
      setPendingReferralCode(urlRefCode);
    }
  }, [urlRefCode]);

  const loadReferralStats = useCallback(async () => {
    setRefreshing(true);
    const data = await fetchReferrals();
    if (data) {
      setReferralSummary(data);
    }
    setRefreshing(false);
  }, [fetchReferrals]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void fetchReferrals().then((data) => {
      if (active && data) {
        setReferralSummary(data);
      }
    });
    return () => {
      active = false;
    };
  }, [user, fetchReferrals]);

  const myReferralCode =
    referralSummary?.referralCode ?? user?.referralCode ?? "";
  const myReferralCount =
    referralSummary?.referralCount ?? user?.referralCount ?? 0;
  const referredBuilders = referralSummary?.referrals ?? [];
  const sharePath = myReferralCode
    ? `share.buildmates.in/${myReferralCode}`
    : "";
  const shareUrl = sharePath ? `https://${sharePath}` : "";

  function handleCopyLink() {
    if (typeof window === "undefined") return;
    if (!user || !shareUrl) {
      setNeedsSignInHint(true);
      return;
    }
    navigator.clipboard?.writeText(shareUrl).then(() => {
      setCopied(true);
      setNeedsSignInHint(false);
      setTimeout(() => setCopied(false), 2200);
    });
  }

  return (
    <section
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#F3F8FF] px-4 pt-20 pb-14 sm:px-6 sm:pt-24 sm:pb-20"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(16, 32, 24, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 32, 24, 0.08) 1px, transparent 1px)",
        backgroundSize: "36px 36px",
      }}
    >
      <div className="relative mx-auto w-full max-w-md">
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

            {user ? (
              <div className="mt-6 border-2 border-[#102018] bg-[#EEF6F1] p-5 shadow-[4px_4px_0px_#102018]">
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#102018] bg-[#9EFF75] text-[#102018]">
                    <CheckIcon className="h-4 w-4" />
                  </div>
                  <p className="mt-2.5 text-base font-semibold text-[#102018]">
                    You are on BUILDMATES!
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#3F5248]">
                    Welcome, {user.name}. Join the other places where we are below.
                  </p>
                </div>

                <div className="mt-4 space-y-2.5 border-t-2 border-[#102018] pt-4">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="w-full border-2 border-[#102018] bg-white px-3 py-2.5 text-left transition-colors hover:bg-[#F7FAF8] cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#3F5248]">
                        Your share link
                      </span>
                      <span className="text-[11px] font-semibold text-[#0F7B4F]">
                        {copied ? "Copied" : "Click to copy"}
                      </span>
                    </div>
                    <p className="mt-1 truncate font-mono text-xs font-bold text-[#102018]">
                      {sharePath || "Generating link..."}
                    </p>
                  </button>
                  <div className="flex items-center justify-between border-2 border-[#102018] bg-white px-3 py-2.5">
                    <div>
                      <p className="text-[11px] font-medium text-[#3F5248]">
                        People referred
                      </p>
                      <p className="mt-0.5 text-lg font-bold tabular-nums leading-tight text-[#102018]">
                        {myReferralCount}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void loadReferralStats();
                      }}
                      disabled={refreshing}
                      className="border-2 border-[#102018] bg-[#F7FAF8] px-2.5 py-1 text-[11px] font-semibold text-[#102018] cursor-pointer disabled:opacity-50"
                    >
                      {refreshing ? "..." : "Refresh"}
                    </button>
                  </div>
                </div>

                {referredBuilders.length > 0 && (
                  <div className="mt-3 border-2 border-[#102018] bg-white px-3 py-2.5">
                    <p className="text-[11px] font-semibold text-[#102018]">
                      Builders joined via your link
                    </p>
                    <ul className="mt-1.5 max-h-28 space-y-1 overflow-y-auto">
                      {referredBuilders.map((entry, idx) => (
                        <li
                          key={`${entry.name}-${idx}`}
                          className="flex items-center justify-between text-xs text-[#3F5248]"
                        >
                          <span className="truncate font-medium text-[#102018]">
                            {entry.name}
                          </span>
                          <span className="ml-2 shrink-0 text-[11px]">
                            {entry.joinedAt}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-7 space-y-3">
                {activePendingRef && (
                  <div className="border-2 border-[#102018] bg-[#FFE14D] px-3.5 py-2 text-center text-xs font-semibold text-[#102018] shadow-[3px_3px_0px_#102018]">
                    Invited via{" "}
                    <span className="font-mono">
                      share.buildmates.in/{activePendingRef}
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    window.location.href = getGoogleAuthUrl(
                      "/join",
                      activePendingRef
                    );
                  }}
                  className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full border-2 border-[#102018] bg-[#7f00ff] px-6 text-sm font-semibold text-white shadow-[4px_4px_0px_#102018] cursor-pointer"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.27v3.09A12 12 0 0 0 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.63H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.37l4.01-3.09z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.63l4.01 3.09c.95-2.85 3.6-4.96 6.72-4.96z"
                      />
                    </svg>
                  </span>
                  Sign in with Google
                </button>
              </div>
            )}

            <div className="mt-4">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border-2 border-[#102018] bg-white px-4 text-xs font-semibold text-[#102018] shadow-[3px_3px_0px_#102018] cursor-pointer"
              >
                {copied ? (
                  <>
                    <CheckIcon className="h-3.5 w-3.5 text-[#0F7B4F]" />
                    Copied {sharePath}
                  </>
                ) : (
                  "Refer"
                )}
              </button>
              {needsSignInHint && !user && (
                <p className="mt-2 text-center text-xs font-medium text-[#3F5248]">
                  Sign in with Google above first to get your{" "}
                  <span className="font-mono">share.buildmates.in</span> link
                  and track referrals.
                </p>
              )}
            </div>

            {/* BUILDMATES Social Channels */}
            <div className="mt-7 space-y-2.5 border-t-2 border-[#102018] pt-5">
              {BUILDMATES_SOCIALS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[46px] items-center justify-between border-2 border-[#102018] bg-[#F7FAF8] px-4 py-2 text-sm font-semibold text-[#102018] shadow-[3px_3px_0px_#102018]"
                >
                  <span className="flex items-center gap-2.5">
                    <PlatformLogo platform={item.platform} />
                    {item.title}
                  </span>
                  <ArrowRightIcon className="h-4 w-4 text-[#102018]" />
                </a>
              ))}
            </div>

            {/* Referral Community */}
            <div className="mt-6 border-t-2 border-[#102018] pt-5">
              <div className="flex items-center gap-2.5">
                <Image
                  src={referralCommunityLogo}
                  alt="Referral Community logo"
                  width={120}
                  height={32}
                  className="h-7 w-auto object-contain"
                />
                <span className="text-xs font-semibold text-[#102018]">
                  Referral Community
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {REFERRAL_SOCIALS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[42px] items-center justify-center gap-2 border-2 border-[#102018] bg-white px-3 py-2 text-xs font-semibold text-[#102018] shadow-[3px_3px_0px_#102018]"
                  >
                    <PlatformLogo platform={item.platform} />
                    {item.title}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
