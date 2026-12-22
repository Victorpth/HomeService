import { connection } from "next/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CookDetail } from "@/components/home/cook-detail";
import { LoadingText } from "@/components/loading-text";
import type { BookingViewer } from "@/components/home/booking-panel";
import { getProfile } from "@/lib/auth";
import { dateKeyInParis } from "@/lib/calendar";
import { suspendedCatalogKeys } from "@/lib/catalog";
import { sampleCookById } from "@/lib/sample-cooks";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const id = (await params).id;
  const cook = sampleCookById(id);
  const hidden = await suspendedCatalogKeys();
  return { title: cook && !hidden.includes(id) ? cook.name : "Cook" };
}

export default function AvailableCookPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<LoadingText className="px-6 py-12 text-sm text-muted" />}>
        <Cook params={params} />
      </Suspense>
    </main>
  );
}

async function Cook({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const id = (await params).id;
  const cook = sampleCookById(id);
  const hiddenIds = await suspendedCatalogKeys();

  if (!cook || hiddenIds.includes(id)) {
    notFound();
  }

  const profile = await getProfile();
  const viewer: BookingViewer = !profile ? "anonymous" : profile.role === "host" ? "host" : "member";

  return <CookDetail today={dateKeyInParis()} cook={cook} viewer={viewer} />;
}
