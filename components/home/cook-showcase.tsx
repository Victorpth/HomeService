"use client";

import Link from "next/link";
import { useState } from "react";

import { CookCard } from "@/components/home/cook-card";
import { CookSearch } from "@/components/home/cook-search";
import { primaryButtonClassName } from "@/components/styles";
import { availablePath, defaultCookFilters, resolveFilters, type CookFilters } from "@/lib/cook-filters";
import { sampleCooks } from "@/lib/sample-cooks";

const examples = sampleCooks.slice(0, 4);

export function CookShowcase({
  today,
  links,
}: {
  today: string;
  links: { href: string; label: string }[];
}) {
  const [filters, setFilters] = useState<CookFilters>(defaultCookFilters);
  const { active, unavailable, matches } = resolveFilters(filters, today);
  const [featured, ...others] = examples;
  const resultLabel =
    matches.length === 1 ? "See 1 available cook" : `See ${matches.length} available cooks`;

  function changeFilters(next: CookFilters) {
    setFilters(resolveFilters(next, today).active);
  }

  return (
    <>
      <section className="bg-navy text-paper">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex max-w-xl flex-col gap-8">
              <div className="flex flex-col gap-4">
                <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                  Homemade meals, served at your table
                </h1>
                <p className="text-lg text-paper/80">A cook comes to your home. You stay with your guests.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {links.map((link, index) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={
                      index === 0
                        ? "inline-flex h-11 items-center justify-center rounded-full bg-paper px-5 text-sm font-medium text-navy"
                        : "inline-flex h-11 items-center justify-center rounded-full border border-paper/40 px-5 text-sm font-medium text-paper"
                    }
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-semibold tracking-tight">Cooks for your table</h2>
                <p className="text-sm leading-6 text-paper/75">
                  Set the filters, then open the cooks who are free that day.
                </p>
              </div>
            </div>
            {featured ? <CookCard cook={featured} priority /> : null}
          </div>
          <CookSearch
            today={today}
            filters={active}
            unavailable={unavailable}
            matchCount={matches.length}
            onChange={changeFilters}
            onClear={() => changeFilters(defaultCookFilters)}
            description="Cuisine, area, price, and a date. Then open the list."
            cta={
              <Link href={availablePath(active)} className={`${primaryButtonClassName} w-full sm:w-fit`}>
                {resultLabel}
              </Link>
            }
          />
        </div>
      </section>
      {others.length > 0 ? (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 pt-8">
          <h2 className="text-2xl font-semibold tracking-tight text-navy">A few examples</h2>
          <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
            {others.map((cook) => (
              <li key={cook.id} className="w-[82%] shrink-0 snap-start sm:w-auto">
                <CookCard cook={cook} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}
