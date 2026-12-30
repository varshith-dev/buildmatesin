"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";
import { formatInr } from "@/lib/craftData";
import { useCraftStore } from "@/lib/useCraftStore";
import { ArrowRightIcon } from "./Icons";

export function CraftSellerDashboard() {
  const router = useRouter();
  const { loading,user, listings, savedIds, inquiries, logout, removeListing } =
    useCraftStore();

  useEffect(() => {
    if (!user && !loading) {
      router.replace("/craft/login?next=/craft/dashboard");
    }
  }, [user, router, loading]);

  if (!user) {
    return (
      <section className="mx-auto max-w-md px-5 py-24 text-center text-sm text-[#455A4F]">
        Redirecting to sign in...
      </section>
    );
  }

  const myListings = listings.filter((item) => item.isUserListing);

  return (
    <section className="mx-auto w-full max-w-4xl px-5 pt-20 pb-14 sm:px-8 sm:pt-24">
      <div className="flex flex-col gap-4 border-b border-[#DDE6E0] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#102018] sm:text-3xl">
            Seller Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#455A4F]">
            {user.name} · {user.city}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/craft"
            className="inline-flex h-10 items-center rounded-full border border-[#DDE6E0] bg-white px-4 text-xs font-semibold text-[#102018]"
          >
            Browse Craft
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
            className="text-xs font-medium text-[#455A4F] underline underline-offset-4 cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Compact Metrics */}
      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
        <div className="border border-[#DDE6E0] bg-[#F7FAF8] p-4">
          <p className="text-xs text-[#455A4F]">Active listings</p>
          <p className="mt-1 text-2xl font-semibold text-[#102018]">
            {myListings.length}
          </p>
        </div>
        <div className="border border-[#DDE6E0] bg-[#F7FAF8] p-4">
          <p className="text-xs text-[#455A4F]">Buyer inquiries</p>
          <p className="mt-1 text-2xl font-semibold text-[#102018]">
            {inquiries.length}
          </p>
        </div>
        <div className="border border-[#DDE6E0] bg-[#F7FAF8] p-4">
          <p className="text-xs text-[#455A4F]">Saved items</p>
          <p className="mt-1 text-2xl font-semibold text-[#102018]">
            {savedIds.length}
          </p>
        </div>
      </div>

      {/* Your Listings */}
      <div className="mt-8 border border-[#DDE6E0] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#102018]">
            Your listings
          </h2>
          <span className="text-xs text-[#5A6D63]">
            {myListings.length} total
          </span>
        </div>

        {myListings.length === 0 ? (
          <p className="mt-4 text-sm text-[#455A4F]">
            You haven&apos;t listed any components yet.{" "}
            <Link
              href="/craft/sell"
              className="font-medium text-[#102018] underline underline-offset-4"
            >
              List your first item
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#EDF2EF]">
            {myListings.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <Image
                    src={item.image}
                    alt={item.title}
                    width={48}
                    height={48}
                    unoptimized={
                      item.image.startsWith("/api/") ||
                      item.image.startsWith("data:")
                    }
                    className="h-12 w-12 rounded-lg border border-[#DDE6E0] bg-[#F7FAF8] object-contain p-1"
                  />
                  <div>
                    <Link
                      href={`/craft/${item.id}`}
                      className="text-sm font-medium text-[#102018] hover:underline"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-[#5A6D63]">
                      {formatInr(item.price)} · {item.condition} ·{" "}
                      {item.postedAt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href={`/craft/${item.id}`}
                    className="text-xs font-medium text-[#102018] underline underline-offset-4"
                  >
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeListing(item.id)}
                    className="text-xs font-medium text-[#B91C1C] underline underline-offset-4 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Buyer Inquiries */}
      <div className="mt-6 border border-[#DDE6E0] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#102018]">
            Buyer messages
          </h2>
          <span className="text-xs text-[#5A6D63]">
            {inquiries.length} received
          </span>
        </div>

        {inquiries.length === 0 ? (
          <p className="mt-4 text-sm text-[#455A4F]">No buyer messages yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-[#EDF2EF]">
            {inquiries.map((inq) => (
              <div key={inq.id} className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/craft/${inq.listingId}`}
                    className="text-xs font-semibold text-[#102018] hover:underline"
                  >
                    {inq.listingTitle}
                  </Link>
                  <span className="text-[11px] text-[#5A6D63]">
                    {inq.sentAt}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#3F5248]">{inq.message}</p>
                <div className="mt-2 flex items-center justify-between text-xs text-[#5A6D63]">
                  <span>
                    From {inq.senderName} ({inq.senderEmail})
                  </span>
                  <a
                    href={`mailto:${inq.senderEmail}?subject=${encodeURIComponent(
                      `Re: ${inq.listingTitle}`
                    )}`}
                    className="font-medium text-[#102018] underline underline-offset-4"
                  >
                    Reply
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
