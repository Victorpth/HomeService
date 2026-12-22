"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useI18n } from "@/components/i18n/locale-provider";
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
import { fill } from "@/lib/i18n/config";

export function AvailableResults({
  today,
  initialFilters,
  hiddenIds,
}: {
  today: string;
  initialFilters: CookFilters;
  hiddenIds: readonly string[];
}) {
  const { locale, copy } = useI18n();
  const router = useRouter();
  const [filters, setFilters] = useState(initialFilters);
  const { active, unavailable, matches } = resolveFilters(filters, today, hiddenIds);
  const freeLabel =
    matches.length === 1 ? copy.cooksFreeOne : fill(copy.cooksFreeMany, { count: matches.length });

  function changeFilters(next: CookFilters) {
    const resolved = resolveFilters(next, today, hiddenIds).active;
    setFilters(resolved);
    router.replace(availablePath(resolved), { scroll: false });
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <div className="flex flex-col gap-3">
        <Link href="/" className={`${textLinkClassName} w-fit`}>
          {copy.home}
        </Link>
        <h1 className="text-4xl font-semibold tracking-tight text-navy">{copy.availableCooks}</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted">
          {active.date ? fill(copy.cooksFreeOn, { free: freeLabel, date: formatDateKey(active.date, locale) }) : freeLabel}
          {copy.afterFree}
          {copy.examplesNote}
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
          <h2 className="text-lg font-semibold text-navy">{copy.noCookFree}</h2>
          <p className="text-sm leading-6 text-muted">{copy.widenSearch}</p>
        </div>
      )}
    </div>
  );
}
