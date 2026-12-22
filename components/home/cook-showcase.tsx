"use client";

import Link from "next/link";
import { useState } from "react";

import { CookCard } from "@/components/home/cook-card";
import { CookSearch } from "@/components/home/cook-search";
import { primaryButtonClassName } from "@/components/styles";
import { availablePath, defaultCookFilters, resolveFilters, type CookFilters } from "@/lib/cook-filters";
import { sampleZones, topCooksInCity } from "@/lib/sample-cooks";

export function CookShowcase({
  today,
  links,
  city,
  hiddenIds,
}: {
  today: string;
  links: { href: string; label: string }[];
  city: string;
  hiddenIds: readonly string[];
}) {
  const [filters, setFilters] = useState<CookFilters>({ ...defaultCookFilters, zone: city });
  const { active, unavailable, matches } = resolveFilters(filters, today, hiddenIds);
  const weekly = topCooksInCity(city, 4, hiddenIds);
  const featured = weekly[0];
  const resultLabel =
    matches.length === 1 ? "See 1 available cook" : `See ${matches.length} available cooks`;

  function changeFilters(next: CookFilters) {
    setFilters(resolveFilters(next, today, hiddenIds).active);
  }

  return (
    <>
      <section className="bg-navy text-paper">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex max-w-xl flex-col gap-8">
              <div className="flex flex-col gap-4">
                <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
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
                        ? "inline-flex h-11 items-center justify-center rounded-full bg-paper px-5 text-sm font-medium text-navy transition duration-200 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper motion-safe:hover:-translate-y-0.5"
                        : "inline-flex h-11 items-center justify-center rounded-full border border-paper/40 px-5 text-sm font-medium text-paper transition duration-200 hover:border-paper hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper motion-safe:hover:-translate-y-0.5"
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
            description="Cuisine, city, price, and a date. Then open the list."
            cta={
              <Link href={availablePath(active)} className={`${primaryButtonClassName} w-full sm:w-fit`}>
                {resultLabel}
              </Link>
            }
          />
        </div>
      </section>
      <section id="top-cooks" className="scroll-mt-6 bg-navy/[0.04]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-14">
        <div className="flex flex-col gap-4">
          <div className="flex max-w-xl flex-col gap-2">
            <h2 className="text-3xl font-semibold tracking-tight text-navy">Top cooks this week</h2>
            <span className="h-0.5 w-10 bg-copper" aria-hidden="true" />
            <p className="text-sm leading-6 text-muted">
              The four highest rated cooks in {city}. They come to your home anywhere in the city.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="City">
            {sampleZones.map((zone) => {
              const selected = zone === city;
              return (
                <Link
                  key={zone}
                  href={`/?city=${encodeURIComponent(zone)}#top-cooks`}
                  scroll={false}
                  aria-current={selected ? "true" : undefined}
                  className={`inline-flex h-11 items-center justify-center rounded-full px-4 text-sm font-medium ${
                    selected
                      ? "bg-navy text-paper"
                      : "border border-navy/15 bg-white text-navy transition duration-200 hover:border-navy"
                  }`}
                >
                  {zone}
                </Link>
              );
            })}
          </div>
        </div>
        <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 xl:grid-cols-4">
          {weekly.map((cook) => (
            <li key={cook.id} className="w-[82%] shrink-0 snap-start sm:w-auto">
              <CookCard cook={cook} />
            </li>
          ))}
        </ul>
        </div>
      </section>
    </>
  );
}
