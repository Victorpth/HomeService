"use client";

import Link from "next/link";
import { useState } from "react";

import { useI18n } from "@/components/i18n/locale-provider";
import { surfaceClassName } from "@/components/styles";
import { fill } from "@/lib/i18n/config";
import { cityLabel } from "@/lib/i18n/copy";
import type { CityShare } from "@/lib/kpis";

export function CityPresence({
  cities,
  title,
  note,
}: {
  cities: CityShare[];
  title: string;
  note: string;
}) {
  const { copy } = useI18n();
  const [active, setActive] = useState(cities[0]?.city ?? "");
  const peak = Math.max(1, ...cities.map((city) => city.cooks));
  const selected = cities.find((city) => city.city === active) ?? cities[0];

  return (
    <div className={`${surfaceClassName} flex flex-col gap-4 p-5 sm:p-6`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 className="text-sm font-medium text-navy">{title}</h3>
        {selected ? (
          <p className="text-sm text-muted">
            {cityLabel(copy, selected.city)} · {fill(copy.cityCooks, { count: selected.cooks })}
          </p>
        ) : null}
      </div>
      <ul className="flex flex-col gap-3">
        {cities.map((city) => {
          const width = Math.max(8, Math.round((city.cooks / peak) * 100));
          const isActive = city.city === active;

          return (
            <li key={city.city}>
              <Link
                href={`/available?zone=${encodeURIComponent(city.city)}`}
                onMouseEnter={() => setActive(city.city)}
                onFocus={() => setActive(city.city)}
                className="flex flex-col gap-1"
              >
                <span className="flex items-center justify-between text-sm">
                  <span className={isActive ? "font-medium text-navy" : "text-ink"}>{cityLabel(copy, city.city)}</span>
                  <span className="text-muted">{city.cooks}</span>
                </span>
                <span className="h-2 overflow-hidden rounded-full bg-navy/10">
                  <span
                    className={`block h-full rounded-full transition duration-200 ${isActive ? "bg-navy" : "bg-copper"}`}
                    style={{ width: `${width}%` }}
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-muted">{note}</p>
    </div>
  );
}
