"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import {
  CRAFT_CATEGORIES,
  type CraftCategory,
  formatInr,
  getCategoryPalette,
} from "@/lib/craftData";
import { useCraftStore } from "@/lib/useCraftStore";
import Grainient from "./Grainient";
import { ArrowRightIcon } from "./Icons";

export function CraftMarketplace() {
  const { loading,loadError,user, listings, savedIds, toggleSaved } = useCraftStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CraftCategory>("All");
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (savedOnly && !savedIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [listings, query, category, savedOnly, savedIds]);

  const hasFilters = Boolean(query || category !== "All" || savedOnly);

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Header */}
      <div className="flex flex-col gap-5 border-b border-[#DDE6E0] pb-7 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[#102018] sm:text-4xl">
            Craft Marketplace
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#455A4F] sm:text-base">
            Buy and sell surplus boards, sensors, and bench hardware with
            fellow builders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user ? (
            <Link
              href="/craft/dashboard"
              className="inline-flex h-11 items-center justify-center rounded-full border-2 border-[#102018] bg-white px-5 text-sm font-semibold text-[#102018] shadow-[3px_3px_0px_#102018]"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/craft/login"
              className="inline-flex h-11 items-center justify-center rounded-full border-2 border-[#102018] bg-white px-5 text-sm font-semibold text-[#102018] shadow-[3px_3px_0px_#102018]"
            >
              Sign in
            </Link>
          )}

          <Link
            href="/craft/sell"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border-2 border-[#102018] bg-[#7f00ff] px-6 text-sm font-semibold text-white shadow-[3px_3px_0px_#102018]"
          >
            Sell item
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Minimal Search Bar */}
      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label htmlFor="craft-search" className="sr-only">
          Search components
        </label>
        <input
          id="craft-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search boards, sensors, 3D parts, city..."
          className="h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#102018] focus:bg-white focus:outline-none"
        />

        <label htmlFor="craft-category" className="sr-only">
          Category
        </label>
        <select
          id="craft-category"
          value={category}
          onChange={(e) => setCategory(e.target.value as CraftCategory)}
          className="h-11 rounded-xl border border-[#DDE6E0] bg-white px-3.5 text-sm text-[#102018] focus:border-[#102018] focus:outline-none"
        >
          {CRAFT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "All categories" : cat}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setSavedOnly((prev) => !prev)}
          className={`inline-flex h-11 items-center justify-center rounded-xl border px-4 text-sm font-medium cursor-pointer ${
            savedOnly
              ? "border-[#102018] bg-[#102018] text-white"
              : "border-[#DDE6E0] bg-white text-[#102018]"
          }`}
        >
          Saved ({savedIds.length})
        </button>
      </div>

      {/* Empty State or Listings */}
      {loading || loadError ? (
        <p className="py-12 text-center" role="status">{loading ? "Loading components…" : "Could not load Craft. Please refresh and try again."}</p>
      ) : filtered.length === 0 ? (
        <div className="mt-8 border border-[#DDE6E0] bg-[#F7FAF8] p-10 text-center">
          <p className="text-base font-semibold text-[#102018]">
            {listings.length === 0
              ? "No components listed yet."
              : "No matching components found."}
          </p>
          <p className="mt-1.5 text-sm text-[#455A4F]">
            {listings.length === 0
              ? "Be the first maker to list a surplus board, sensor, or tool."
              : "Try clearing your search or category filter."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                  setSavedOnly(false);
                }}
                className="inline-flex h-10 items-center justify-center rounded-full border-2 border-[#102018] bg-white px-5 text-xs font-semibold text-[#102018] shadow-[3px_3px_0px_#102018] cursor-pointer"
              >
                Reset filters
              </button>
            ) : null}
            <Link
              href="/craft/sell"
              className="inline-flex h-10 items-center justify-center rounded-full border-2 border-[#102018] bg-[#7f00ff] px-6 text-xs font-semibold text-white shadow-[3px_3px_0px_#102018]"
            >
              List a component
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isSaved = savedIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="flex flex-col border border-[#DDE6E0] bg-white"
              >
                <Link
                  href={`/craft/${item.id}`}
                  className="relative flex h-52 items-center justify-center overflow-hidden bg-[#F7FAF8] p-6"
                >
                  <div className="pointer-events-none absolute inset-0">
                    <Grainient
                      colors={getCategoryPalette(item.category)}
                      angle={55}
                      flow={0.8}
                      silk={0.35}
                      grainAmount={0.08}
                      interactive={false}
                      intro={false}
                    />
                  </div>
                  <Image
                    src={item.image}
                    alt={item.title}
                    width={220}
                    height={160}
                    unoptimized={
                      item.image.startsWith("/api/") ||
                      item.image.startsWith("data:")
                    }
                    className="relative z-10 h-36 w-auto object-contain"
                  />
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5A6D63]">
                    <span>{item.condition}</span>
                    <span>{item.location}</span>
                  </div>

                  <Link href={`/craft/${item.id}`} className="mt-2 block">
                    <h2 className="text-base font-semibold leading-snug text-[#102018]">
                      {item.title}
                    </h2>
                  </Link>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#455A4F]">
                    {item.description}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-[#EDF2EF] pt-4 mt-5">
                    <p className="text-lg font-semibold text-[#102018]">
                      {formatInr(item.price)}
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSaved(item.id)}
                        aria-label={
                          isSaved ? "Remove from saved" : "Save item"
                        }
                        className={`inline-flex h-9 items-center rounded-full border px-3 text-xs font-medium cursor-pointer ${
                          isSaved
                            ? "border-[#102018] bg-[#102018] text-white"
                            : "border-[#DDE6E0] bg-white text-[#102018]"
                        }`}
                      >
                        {isSaved ? "Saved" : "Save"}
                      </button>
                      <Link
                        href={`/craft/${item.id}`}
                        className="inline-flex h-9 items-center rounded-full bg-[#7f00ff] px-4 text-xs font-semibold text-white"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
