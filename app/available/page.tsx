import { connection } from "next/server";
import { Suspense } from "react";

import { AvailableResults } from "@/components/home/available-results";
import { LoadingText } from "@/components/loading-text";
import { dateKeyInParis } from "@/lib/calendar";
import { suspendedCatalogKeys } from "@/lib/catalog";
import { filtersFromSearchParams } from "@/lib/cook-filters";

export const metadata = {
  title: "Available cooks",
};

export default function AvailablePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<LoadingText className="px-6 py-12 text-sm text-muted" />}>
        <Available searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Available({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  return (
    <AvailableResults
      today={dateKeyInParis()}
      initialFilters={filtersFromSearchParams(await searchParams)}
      hiddenIds={await suspendedCatalogKeys()}
    />
  );
}
