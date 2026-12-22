import { connection } from "next/server";
import { Suspense } from "react";

import { AvailableResults } from "@/components/home/available-results";
import { LoadingText } from "@/components/loading-text";
import { dateKeyInParis } from "@/lib/calendar";
import { readListedCooks, suspendedCatalogKeys } from "@/lib/catalog";
import { filtersFromSearchParams, pageFromSearchParams } from "@/lib/cook-filters";
import { priceBoundsFromCooks, zonesFromCooks } from "@/lib/sample-cooks";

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
  const params = await searchParams;
  const cooks = await readListedCooks();

  return (
    <AvailableResults
      today={dateKeyInParis()}
      cooks={cooks}
      initialFilters={filtersFromSearchParams(params, zonesFromCooks(cooks), priceBoundsFromCooks(cooks))}
      initialPage={pageFromSearchParams(params)}
      hiddenIds={await suspendedCatalogKeys()}
    />
  );
}
