import type { Metadata } from "next";
import { Suspense } from "react";
import { CraftDetailView } from "@/components/CraftDetailView";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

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
    <div className="flex min-h-screen flex-col bg-white text-[#102018]">
      <SiteHeader active="craft" />
      <main className="flex-1">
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
      <SiteFooter />
    </div>
  );
}
