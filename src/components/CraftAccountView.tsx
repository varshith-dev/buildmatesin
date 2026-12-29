"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef } from "react";
import { formatInr } from "@/lib/craftData";
import { useCraftStore } from "@/lib/useCraftStore";
import { CraftLoginCard } from "./CraftLoginCard";
import { ArrowRightIcon } from "./Icons";

export function CraftAccountView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const gtoken = searchParams.get("gtoken");
  const gerror = searchParams.get("gerror") ?? "";
  const board = ["/craft/jobs", "/craft/events", "/craft/discussions"].includes(nextPath || "") ? nextPath?.slice(6) : null;
  const safeNext =
    nextPath && (nextPath === "/join" || nextPath.startsWith("/craft"))
      ? nextPath
      : null;
  const {
    user,
    listings,
    savedIds,
    logout,
    removeListing,
    completeOAuthLogin,
  } = useCraftStore();
  const handledTokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (!gtoken || handledTokenRef.current === gtoken) return;
    handledTokenRef.current = gtoken;
    void completeOAuthLogin(gtoken).then((res) => {
      if (res.ok) {
        if (board) window.location.assign(board);
        else router.replace(safeNext || "/craft");
      }
    });
  }, [board, gtoken, completeOAuthLogin, router, safeNext]);

  if (!user) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <CraftLoginCard
          nextPath={safeNext}
          initialError={gerror}
          onSuccess={() => {
            if (board) window.location.assign(board);
            else if (safeNext) router.push(safeNext);
          }}
        />
      </section>
    );
  }

  const myListings = listings.filter((item) => item.isUserListing);

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="border border-[#DDE6E0] bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#102018]">
              {user.name}
            </h1>
            <p className="mt-1 text-sm text-[#455A4F]">
              {user.email} · {user.city}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/craft/dashboard"
              className="inline-flex h-10 items-center rounded-full border border-[#DDE6E0] bg-white px-4 text-xs font-semibold text-[#102018]"
            >
              Dashboard
            </Link>
            <Link
              href="/craft/sell"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#7f00ff] px-5 text-xs font-semibold text-white"
            >
              Sell item
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 items-center rounded-full border border-[#DDE6E0] bg-white px-4 text-xs font-semibold text-[#102018] cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 border-t border-[#EDF2EF] pt-6 sm:grid-cols-2">
          <div className="border border-[#DDE6E0] bg-[#F7FAF8] p-4">
            <p className="text-xs font-medium text-[#455A4F]">Your listings</p>
            <p className="mt-1 text-2xl font-semibold text-[#102018]">
              {myListings.length}
            </p>
          </div>
          <div className="border border-[#DDE6E0] bg-[#F7FAF8] p-4">
            <p className="text-xs font-medium text-[#455A4F]">Saved components</p>
            <p className="mt-1 text-2xl font-semibold text-[#102018]">
              {savedIds.length}
            </p>
          </div>
        </div>

        {myListings.length > 0 ? (
          <div className="mt-8 border-t border-[#EDF2EF] pt-6">
            <h2 className="text-base font-semibold text-[#102018]">
              Components you listed
            </h2>
            <div className="mt-3 divide-y divide-[#EDF2EF]">
              {myListings.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <Link
                    href={`/craft/${item.id}`}
                    className="text-sm font-medium text-[#102018] hover:underline"
                  >
                    {item.title} · {formatInr(item.price)}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeListing(item.id)}
                    className="text-xs font-medium text-[#B91C1C] underline underline-offset-4 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-6">
          <Link
            href="/craft"
            className="text-sm font-medium text-[#455A4F] underline underline-offset-4 hover:text-[#102018]"
          >
            Browse Craft Marketplace
          </Link>
        </div>
      </div>
    </section>
  );
}
