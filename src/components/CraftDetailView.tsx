"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import { formatInr, getCategoryPalette } from "@/lib/craftData";
import { contactEmail,useCraftStore } from "@/lib/useCraftStore";
import Grainient from "./Grainient";
import { ArrowRightIcon, CheckIcon } from "./Icons";

interface CraftDetailViewProps {
  id: string;
}

export function CraftDetailView({ id }: CraftDetailViewProps) {
  const router = useRouter();
  const { loading,user, listings, savedIds, toggleSaved, removeListing, sendInquiry } =
    useCraftStore();

  const listing = useMemo(
    () => listings.find((item) => item.id === id),
    [listings, id]
  );

  const related = useMemo(() => {
    if (!listing) return [];
    return listings
      .filter((item) => item.id !== listing.id && item.category === listing.category)
      .slice(0, 3);
  }, [listings, listing]);

  const [showContact, setShowContact] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [contactError, setContactError] = useState("");

  const [email,setEmail]=useState("")
  React.useEffect(()=>{
    let current=true
    setEmail("")
    if(user && showContact)void contactEmail(id).then(value=>{if(current)setEmail(value)}).catch(()=>{})
    return ()=>{current=false}
  },[user?.id,showContact,id])
  if(loading)return <p className="p-12 text-center">Loading listing…</p>
  if (!listing) {
    return (
      <section className="mx-auto max-w-4xl px-5 py-16 text-center sm:px-8">
        <h1 className="text-2xl font-semibold text-[#102018]">
          Component not found
        </h1>
        <p className="mt-2 text-sm text-[#455A4F]">
          This listing may have been removed or sold.
        </p>
        <Link
          href="/craft"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#7f00ff] px-6 text-sm font-semibold text-white"
        >
          Back to Craft Marketplace
        </Link>
      </section>
    );
  }

  const isSaved = savedIds.includes(listing.id);

  async function handleSendInquiry(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!listing) return;
    const trimmed = message.trim();
    if (!trimmed) {
      setContactError("Write a short note about pickup or shipping.");
      return;
    }
    setContactError("");
    const result = await sendInquiry(listing.id, trimmed);
    if (!result.ok) {
      setContactError(result.error || "Could not send message.");
      return;
    }
    setSent(true);
  }

  async function handleRemove() {
    if (!listing) return;
    await removeListing(listing.id);
    router.push("/craft");
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
      <nav aria-label="Breadcrumb" className="text-sm text-[#455A4F]">
        <Link href="/craft" className="hover:text-[#102018]">
          Craft Marketplace
        </Link>
        <span className="mx-2 text-[#9EB0A6]">/</span>
        <span className="text-[#102018]">{listing.category}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_1fr]">
        {/* Component Visual */}
        <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden border border-[#DDE6E0] bg-[#F7FAF8] p-8 sm:min-h-[420px]">
          <div className="pointer-events-none absolute inset-0">
            <Grainient
              colors={getCategoryPalette(listing.category)}
              angle={55}
              flow={0.8}
              silk={0.35}
              grainAmount={0.08}
              interactive={false}
              intro={false}
            />
          </div>
          <Image
            src={listing.image}
            alt={listing.title}
            width={420}
            height={320}
            unoptimized={
              listing.image.startsWith("/api/") ||
              listing.image.startsWith("data:")
            }
            className="relative z-10 max-h-[300px] w-auto object-contain"
          />
        </div>

        {/* Component Info & Actions */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#5A6D63]">
            <span>
              {listing.condition} · {listing.shipping}
            </span>
            <span>Posted {listing.postedAt}</span>
          </div>

          <h1 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#102018] sm:text-3xl">
            {listing.title}
          </h1>

          <p className="mt-4 text-3xl font-semibold text-[#102018]">
            {formatInr(listing.price)}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-[#3F5248] sm:text-base">
            {listing.description}
          </p>

          {listing.specs.length > 0 ? (
            <div className="mt-6 border-t border-[#EDF2EF] pt-5">
              <h2 className="text-sm font-semibold text-[#102018]">
                Key specifications
              </h2>
              <ul className="mt-2.5 space-y-1.5 text-sm text-[#455A4F]">
                {listing.specs.map((spec) => (
                  <li key={spec}>• {spec}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Seller Summary */}
          <div className="mt-6 flex items-center justify-between border border-[#DDE6E0] bg-[#F7FAF8] px-4 py-3.5">
            <div>
              <p className="text-sm font-semibold text-[#102018]">
                {listing.sellerName}
              </p>
              <p className="text-xs text-[#455A4F]">
                {listing.sellerHandle} · {listing.location}
              </p>
            </div>
            <span className="text-xs font-medium text-[#0F7B4F]">
              Verified member
            </span>
          </div>

          {/* Primary Actions */}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  router.push(
                    `/craft/login?next=${encodeURIComponent(`/craft/${listing.id}`)}`
                  );
                  return;
                }
                setShowContact((prev) => !prev);
              }}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#7f00ff] px-6 text-sm font-semibold text-white cursor-pointer"
            >
              {showContact ? "Hide contact form" : "Contact seller"}
              <ArrowRightIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => toggleSaved(listing.id)}
              className={`inline-flex h-11 items-center justify-center rounded-full border px-5 text-sm font-semibold cursor-pointer ${
                isSaved
                  ? "border-[#102018] bg-[#102018] text-white"
                  : "border-[#DDE6E0] bg-white text-[#102018]"
              }`}
            >
              {isSaved ? "Saved" : "Save"}
            </button>

            {listing.isUserListing ? (
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex h-11 items-center justify-center rounded-full border border-[#F5C2C2] bg-white px-5 text-sm font-semibold text-[#B91C1C] cursor-pointer"
              >
                Remove listing
              </button>
            ) : null}
          </div>

          {/* Contact Seller Panel */}
          {showContact && user ? (
            <div className="mt-6 border border-[#DDE6E0] bg-white p-5">
              {sent ? (
                <div className="flex flex-col items-start gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0F7B4F]">
                    <CheckIcon className="h-4 w-4" />
                    Message sent to {listing.sellerName}
                  </div>
                  <p className="text-sm text-[#455A4F]">
                    Replies will go to {user.email}. {email && <>You can also email{" "}
                    <a
                      hidden={!email}
                      href={`mailto:${email}?subject=${encodeURIComponent(
                        `[Craft] Inquiry: ${listing.title}`
                      )}`}
                      className="font-medium text-[#102018] underline underline-offset-4"
                    >
                      {email}
                    </a>{" "}
                    directly.</>}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSendInquiry} className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#455A4F]">
                    <span>From: {user.name} ({user.email})</span>
                    <span>To: {listing.sellerHandle}</span>
                  </div>
                  <label htmlFor="seller-message" className="sr-only">
                    Message to seller
                  </label>
                  <textarea
                    id="seller-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={`Hi ${listing.sellerName}, is "${listing.title}" still available for pickup or shipping to ${user.city}?`}
                    className="w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] p-3 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
                  />
                  {contactError ? (
                    <p role="alert" className="text-xs text-[#B91C1C]">
                      {contactError}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="inline-flex h-10 items-center justify-center rounded-full bg-[#7f00ff] px-5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Send message
                    </button>
                    <a
                      hidden={!email}
                      href={`mailto:${email}?subject=${encodeURIComponent(
                        `[Craft] Inquiry: ${listing.title}`
                      )}`}
                      className="text-xs font-medium text-[#455A4F] underline underline-offset-4"
                    >
                      Or open email app
                    </a>
                  </div>
                </form>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Related Listings */}
      {related.length > 0 ? (
        <div className="mt-16 border-t border-[#DDE6E0] pt-10">
          <h2 className="text-xl font-semibold text-[#102018]">
            More in {listing.category}
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/craft/${item.id}`}
                className="flex flex-col border border-[#DDE6E0] bg-white p-4"
              >
                <div className="flex h-36 items-center justify-center bg-[#F7FAF8] p-4">
                  <Image
                    src={item.image}
                    alt={item.title}
                    width={160}
                    height={120}
                    unoptimized={
                      item.image.startsWith("/api/") ||
                      item.image.startsWith("data:")
                    }
                    className="h-24 w-auto object-contain"
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#102018]">
                  {item.title}
                </p>
                <p className="mt-1 text-sm font-medium text-[#455A4F]">
                  {formatInr(item.price)} · {item.location}
                </p>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
