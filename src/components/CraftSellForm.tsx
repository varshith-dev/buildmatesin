"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  CRAFT_CATEGORIES,
  CRAFT_CONDITIONS,
  type CraftCategory,
  type CraftCondition,
} from "@/lib/craftData";
import { useCraftStore } from "@/lib/useCraftStore";
import { ArrowRightIcon } from "./Icons";

const SELL_CATEGORIES = CRAFT_CATEGORIES.filter(
  (c): c is Exclude<CraftCategory, "All"> => c !== "All"
);

export function CraftSellForm() {
  const router = useRouter();
  const { loading,user, addListing, uploadPhoto } = useCraftStore();

  const [title, setTitle] = useState("");
  const [category, setCategory] =
    useState<Exclude<CraftCategory, "All">>("Microcontrollers");
  const [condition, setCondition] = useState<CraftCondition>("Tested Used");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [shipping, setShipping] = useState<
    "Pickup or Ship" | "Local Pickup" | "Ships Pan-India"
  >("Pickup or Ship");
  const [image, setImage] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [specsText, setSpecsText] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user && !loading) {
      router.replace("/craft/login?next=/craft/sell");
    }
  }, [user, router, loading]);

  if (!user) {
    return (
      <section className="mx-auto w-full max-w-md px-5 py-16 text-center sm:px-8">
        <p className="text-sm text-[#455A4F]">
          Redirecting to sign in...
        </p>
        <Link
          href="/craft/login?next=/craft/sell"
          className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-[#7f00ff] px-6 text-sm font-semibold text-white"
        >
          Go to sign in
        </Link>
      </section>
    );
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Please upload a photo under 5 MB.");
      return;
    }
    setError("");
    setUploadingPhoto(true);
    try {
      const uploadedUrl = await uploadPhoto(file);
      setImage(uploadedUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload photo.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;

    const numericPrice = Number(price);
    if (!title.trim()) {
      setError("Enter a clear component title.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Enter a valid price in INR.");
      return;
    }
    if (!image) {
      setError("Upload a photo of your component.");
      return;
    }
    if (!description.trim()) {
      setError("Add a short description of condition and included parts.");
      return;
    }

    const specs = specsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const handleSlug = user.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 14);

    try {
      const createdId = await addListing({
        title: title.trim(),
        price: Math.round(numericPrice),
        category,
        condition,
        location: location.trim() || user.city,
        shipping,
        image,
        description: description.trim(),
        specs,
        sellerName: user.name,
        sellerHandle: `@${handleSlug || "builder"}`,
        sellerEmail: user.email,
      });

      router.push(`/craft/${createdId}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not publish listing."
      );
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex items-center justify-between gap-4 border-b border-[#DDE6E0] pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#102018] sm:text-3xl">
            Sell a hardware component
          </h1>
          <p className="mt-1.5 text-sm text-[#455A4F]">
            Listing as <span className="font-medium text-[#102018]">{user.name}</span> ({user.email})
          </p>
        </div>
        <Link
          href="/craft"
          className="text-sm font-medium text-[#455A4F] underline underline-offset-4 hover:text-[#102018]"
        >
          Back to Craft
        </Link>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
        <div>
          <label
            htmlFor="sell-title"
            className="block text-xs font-medium text-[#102018]"
          >
            Component title
          </label>
          <input
            id="sell-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. ESP32-S3 DevKitC + Breadboard Jumper Kit"
            className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="sell-category"
              className="block text-xs font-medium text-[#102018]"
            >
              Category
            </label>
            <select
              id="sell-category"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as Exclude<CraftCategory, "All">)
              }
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-white px-3.5 text-sm text-[#102018] focus:border-[#0F7B4F] focus:outline-none"
            >
              {SELL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sell-condition"
              className="block text-xs font-medium text-[#102018]"
            >
              Condition
            </label>
            <select
              id="sell-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value as CraftCondition)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-white px-3.5 text-sm text-[#102018] focus:border-[#0F7B4F] focus:outline-none"
            >
              {CRAFT_CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sell-price"
              className="block text-xs font-medium text-[#102018]"
            >
              Price (INR ₹)
            </label>
            <input
              id="sell-price"
              type="number"
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="850"
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sell-location"
              className="block text-xs font-medium text-[#102018]"
            >
              City / Location
            </label>
            <input
              id="sell-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={user.city}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="sell-shipping"
              className="block text-xs font-medium text-[#102018]"
            >
              Handover / Shipping
            </label>
            <select
              id="sell-shipping"
              value={shipping}
              onChange={(e) =>
                setShipping(
                  e.target.value as
                    | "Pickup or Ship"
                    | "Local Pickup"
                    | "Ships Pan-India"
                )
              }
              className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-white px-3.5 text-sm text-[#102018] focus:border-[#0F7B4F] focus:outline-none"
            >
              <option value="Pickup or Ship">Pickup or Ship</option>
              <option value="Local Pickup">Local Pickup</option>
              <option value="Ships Pan-India">Ships Pan-India</option>
            </select>
          </div>
        </div>

        {/* Component Photo Upload */}
        <div>
          <span className="block text-xs font-medium text-[#102018]">
            Component photo
          </span>
          <div className="mt-2 flex flex-col items-start gap-3 rounded-xl border border-dashed border-[#DDE6E0] bg-[#F7FAF8] p-5">
            {image ? (
              <div className="flex flex-wrap items-center gap-4">
                <Image
                  src={image}
                  alt="Uploaded component preview"
                  width={120}
                  height={90}
                  unoptimized
                  className="h-24 w-24 rounded-lg border border-[#DDE6E0] bg-white object-contain p-1"
                />
                <div className="flex items-center gap-2.5">
                  <label
                    htmlFor="sell-photo-upload"
                    className="inline-flex h-9 items-center rounded-full border border-[#DDE6E0] bg-white px-4 text-xs font-semibold text-[#102018] cursor-pointer"
                  >
                    {uploadingPhoto ? "Uploading..." : "Change photo"}
                  </label>
                  <button
                    type="button"
                    onClick={() => setImage("")}
                    className="text-xs font-medium text-[#B91C1C] underline underline-offset-4 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="sell-photo-upload"
                className="inline-flex h-10 items-center rounded-full border-2 border-[#102018] bg-white px-5 text-xs font-semibold text-[#102018] shadow-[3px_3px_0px_#102018] cursor-pointer"
              >
                {uploadingPhoto ? "Uploading photo..." : "Upload component photo"}
              </label>
            )}
            <p className="text-xs text-[#5A6D63]">
              PNG, JPG, or WebP up to 5 MB.
            </p>
            <input
              id="sell-photo-upload"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageUpload}
              disabled={uploadingPhoto}
              className="sr-only"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="sell-specs"
            className="block text-xs font-medium text-[#102018]"
          >
            Key specs (comma-separated, optional)
          </label>
          <input
            id="sell-specs"
            type="text"
            value={specsText}
            onChange={(e) => setSpecsText(e.target.value)}
            placeholder="5V Logic, USB-C, Tested with multimeter"
            className="mt-1.5 h-11 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] px-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="sell-description"
            className="block text-xs font-medium text-[#102018]"
          >
            Description
          </label>
          <textarea
            id="sell-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share why you're parting with it, any wear/modifications, and what accessories are included."
            className="mt-1.5 w-full rounded-xl border border-[#DDE6E0] bg-[#F7FAF8] p-4 text-sm text-[#102018] placeholder:text-[#687D72] focus:border-[#0F7B4F] focus:bg-white focus:outline-none"
          />
        </div>

        {error ? (
          <p role="alert" className="text-xs text-[#B91C1C]">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#7f00ff] px-6 text-sm font-semibold text-white cursor-pointer sm:w-auto"
        >
          Publish listing
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
