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
  defaultFiltersFor,
  resolveFilters,
  type CookFilters,
} from "@/lib/cook-filters";
import { fill } from "@/lib/i18n/config";
import { catalogPageSize, priceBoundsFromCooks, type SampleCook } from "@/lib/sample-cooks";

export function AvailableResults({
  today,
  cooks,
  initialFilters,
  initialPage,
  hiddenIds,
}: {
  today: string;
  cooks: SampleCook[];
  initialFilters: CookFilters;
  initialPage: number;
  hiddenIds: readonly string[];
}) {
  const { locale, copy } = useI18n();
  const router = useRouter();
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(initialPage);
  const bounds = priceBoundsFromCooks(cooks);
  const { active, unavailable, matches } = resolveFilters(filters, today, cooks, hiddenIds);
  const pageCount = Math.max(1, Math.ceil(matches.length / catalogPageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = matches.slice((currentPage - 1) * catalogPageSize, currentPage * catalogPageSize);
  const freeLabel =
    matches.length === 1 ? copy.cooksFreeOne : fill(copy.cooksFreeMany, { count: matches.length });

  function changeFilters(next: CookFilters) {
    const resolved = resolveFilters(next, today, cooks, hiddenIds).active;
    setFilters(resolved);
    setPage(1);
    router.replace(availablePath(resolved, 1, bounds), { scroll: false });
  }

  function changePage(next: number) {
    setPage(next);
    router.replace(availablePath(active, next, bounds), { scroll: false });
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
        cooks={cooks}
        onChange={changeFilters}
        onClear={() => changeFilters(defaultFiltersFor(cooks))}
      />
      {cooks.length === 0 ? (
        <p className="text-sm text-muted">{copy.couldNotLoadCatalog}</p>
      ) : visible.length > 0 ? (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((cook, index) => (
              <li key={cook.id}>
                <CookCard cook={cook} priority={index === 0} freeOn={active.date} />
              </li>
            ))}
          </ul>
          {pageCount > 1 ? (
            <div className="flex gap-4 text-sm">
              {currentPage > 1 ? (
                <button type="button" onClick={() => changePage(currentPage - 1)} className={textLinkClassName}>
                  {copy.previous}
                </button>
              ) : null}
              {currentPage < pageCount ? (
                <button type="button" onClick={() => changePage(currentPage + 1)} className={textLinkClassName}>
                  {copy.next}
                </button>
              ) : null}
            </div>
          ) : null}
        </>
      ) : (
        <div className={`${raisedCardClassName} flex flex-col gap-3 p-6`}>
          <h2 className="text-lg font-semibold text-navy">{copy.noCookFree}</h2>
          <p className="text-sm leading-6 text-muted">{copy.widenSearch}</p>
        </div>
      )}
    </div>
  );
}
