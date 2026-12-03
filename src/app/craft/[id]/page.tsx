import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandCornerLogo } from "@/components/BrandCornerLogo";
import { CraftDetailView } from "@/components/CraftDetailView";

export const metadata: Metadata = {
  title: "Component Details — Craft Marketplace",
  description:
    "Inspect specifications, condition, and contact the maker selling this component.",
};

async function CraftDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CraftDetailView id={id} />;
}

export default function CraftDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="min-h-screen bg-white pt-14 text-[#102018] sm:pt-16">
      <BrandCornerLogo />
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-5 py-16 text-sm text-[#455A4F] sm:px-8">
            Loading component details...
          </div>
        }
      >
        <CraftDetailLoader params={params} />
      </Suspense>
    </main>
  );
}
