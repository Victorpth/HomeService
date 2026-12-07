"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { CookCard } from "@/components/home/cook-card";
import { CookSearch } from "@/components/home/cook-search";
import { raisedCardClassName, textLinkClassName } from "@/components/styles";
import { formatDateKey } from "@/lib/calendar";
import {
  availablePath,
  defaultCookFilters,
  resolveFilters,
  type CookFilters,
} from "@/lib/cook-filters";

export function AvailableResults({
  today,
  initialFilters,
  hiddenIds,
}: {
  today: string;
  initialFilters: CookFilters;
  hiddenIds: readonly string[];
}) {
  const router = useRouter();
  const [filters, setFilters] = useState(initialFilters);
  const { active, unavailable, matches } = resolveFilters(filters, today, hiddenIds);

  function changeFilters(next: CookFilters) {
    const resolved = resolveFilters(next, today, hiddenIds).active;
    setFilters(resolved);
    router.replace(availablePath(resolved), { scroll: false });
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <div className="flex flex-col gap-3">
        <Link href="/" className={`${textLinkClassName} w-fit`}>
          Home
        </Link>
        <h1 className="text-4xl font-semibold tracking-tight text-navy">Available cooks</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted">
          {matches.length} {matches.length === 1 ? "cook is" : "cooks are"} free
          {active.date ? ` on ${formatDateKey(active.date)}` : ""}. These are examples. A request is not saved.
        </p>
      </div>
      <CookSearch
        today={today}
        filters={active}
        unavailable={unavailable}
        matchCount={matches.length}
        onChange={changeFilters}
        onClear={() => changeFilters(defaultCookFilters)}
      />
      {matches.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((cook, index) => (
            <li key={cook.id}>
              <CookCard cook={cook} priority={index === 0} freeOn={active.date} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={`${raisedCardClassName} flex flex-col gap-3 p-6`}>
          <h2 className="text-lg font-semibold text-navy">No cook is free</h2>
          <p className="text-sm leading-6 text-muted">Widen the price, change the city, or pick another date.</p>
        </div>
      )}
    </div>
  );
}
