"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import {
  CRAFT_CATEGORIES,
  CRAFT_CONDITIONS,
  type CraftCategory,
  type CraftCondition,
  formatInr,
} from "@/lib/craftData";
import { useCraftStore } from "@/lib/useCraftStore";
import { ArrowRightIcon } from "./Icons";

type SortMode = "newest" | "price-asc" | "price-desc";

export function CraftMarketplace() {
  const { user, listings, savedIds, toggleSaved, logout } = useCraftStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CraftCategory>("All");
  const [condition, setCondition] = useState<CraftCondition | "All">("All");
  const [sort, setSort] = useState<SortMode>("newest");
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = listings.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (condition !== "All" && item.condition !== condition) return false;
      if (savedOnly && !savedIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });

    if (sort === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sort === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [listings, query, category, condition, sort, savedOnly, savedIds]);

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      {/* Top Marketplace Header */}
      <div className="flex flex-col gap-6 border-b border-[#DDE6E0] pb-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[#102018] sm:text-4xl">
            Craft Marketplace
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[#455A4F]">
            Buy, sell, or pass on surplus boards, sensors, 3D printer parts, and
            bench gear directly with fellow makers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/craft/login"
                className="inline-flex h-11 items-center rounded-full border border-[#DDE6E0] bg-white px-4 text-sm font-medium text-[#102018]"
              >
                {user.name}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="text-xs font-medium text-[#455A4F] underline underline-offset-4 cursor-pointer"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              href="/craft/login"
              className="inline-flex h-11 items-center justify-center rounded-full border border-[#DDE6E0] bg-white px-5 text-sm font-semibold text-[#102018]"
            >
              Sign in
            </Link>
          )}

          <Link
            href="/craft/sell"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#7f00ff] px-6 text-sm font-semibold text-white"
          >
            Sell item
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="mt-8 space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <label htmlFor="craft-search" className="sr-only">
            Search components
          </label>
          <input
            id="craft-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Arduino, Raspberry Pi, LoRa, stepper, Bengaluru..."
            className="h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
          />

          <label htmlFor="craft-condition" className="sr-only">
            Filter by condition
          </label>
          <select
            id="craft-condition"
            value={condition}
            onChange={(e) =>
              setCondition(e.target.value as CraftCondition | "All")
            }
            className="h-11 rounded-xl border border-[#DDE6E0] bg-white px-3.5 text-sm text-[#102018] focus:border-[#0F7B4F] focus:outline-none"
          >
            <option value="All">All conditions</option>
            {CRAFT_CONDITIONS.map((cond) => (
              <option key={cond} value={cond}>
                {cond}
              </option>
            ))}
          </select>

          <label htmlFor="craft-sort" className="sr-only">
            Sort listings
          </label>
          <select
            id="craft-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="h-11 rounded-xl border border-[#DDE6E0] bg-white px-3.5 text-sm text-[#102018] focus:border-[#0F7B4F] focus:outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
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

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Component categories"
          className="flex flex-wrap gap-2"
        >
          {CRAFT_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer sm:text-sm ${
                  active
                    ? "bg-[#102018] text-white"
                    : "bg-[#F5F8F6] text-[#455A4F] hover:bg-[#EAF1ED] hover:text-[#102018]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-xs font-medium text-[#5A6D63]">
        <span>
          Showing {filtered.length}{" "}
          {filtered.length === 1 ? "component" : "components"}
        </span>
        {(query || category !== "All" || condition !== "All" || savedOnly) && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setCondition("All");
              setSavedOnly(false);
            }}
            className="text-[#102018] underline underline-offset-4 cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Listings Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 border border-[#DDE6E0] bg-[#F7FAF8] p-10 text-center">
          <p className="text-base font-medium text-[#102018]">
            No matching components found.
          </p>
          <p className="mt-1.5 text-sm text-[#455A4F]">
            Try clearing a filter or list your own surplus part for other
            builders.
          </p>
          <Link
            href="/craft/sell"
            className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[#7f00ff] px-6 text-sm font-semibold text-white"
          >
            List a component
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isSaved = savedIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="flex flex-col border border-[#DDE6E0] bg-white"
              >
                <Link
                  href={`/craft/${item.id}`}
                  className="relative flex h-52 items-center justify-center bg-[#F7FAF8] p-6"
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    width={220}
                    height={160}
                    className="h-36 w-auto object-contain"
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
                    <div>
                      <p className="text-lg font-semibold text-[#102018]">
                        {formatInr(item.price)}
                      </p>
                      <p className="text-xs text-[#5A6D63]">{item.shipping}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSaved(item.id)}
                        aria-label={isSaved ? "Remove from saved" : "Save item"}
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
