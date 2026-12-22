"use client";

import type { ReactNode } from "react";

import { useI18n } from "@/components/i18n/locale-provider";
import { MonthCalendar } from "@/components/home/month-calendar";
import { PriceRange } from "@/components/home/price-range";
import { fieldClassName, secondaryButtonClassName } from "@/components/styles";
import { formatDateKey } from "@/lib/calendar";
import { cookQueryMaxLength, filtersAreDefault, type CookFilters } from "@/lib/cook-filters";
import { cityLabel, cuisineLabelFor } from "@/lib/i18n/copy";
import { cuisinesFromCooks, priceBoundsFromCooks, zonesFromCooks, type SampleCook } from "@/lib/sample-cooks";

export function CookSearch({
  today,
  filters,
  unavailable,
  matchCount,
  cooks,
  onChange,
  onClear,
  description,
  cta,
}: {
  today: string;
  filters: CookFilters;
  unavailable: string[];
  matchCount: number;
  cooks: SampleCook[];
  onChange: (filters: CookFilters) => void;
  onClear: () => void;
  description?: string;
  cta?: ReactNode;
}) {
  const cuisines = cuisinesFromCooks(cooks);
  const zones = zonesFromCooks(cooks);
  const bounds = priceBoundsFromCooks(cooks);
  const { locale, copy } = useI18n();

  return (
    <section aria-label={copy.searchCooks} className="rounded-3xl bg-white p-5 text-ink shadow-[0_24px_60px_-28px_rgba(30,42,58,0.55)] sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold tracking-tight text-navy">{copy.searchCooks}</h2>
          <p className="text-sm text-muted">{description ?? copy.searchBody}</p>
        </div>
        <p className="text-sm font-medium text-navy" aria-live="polite">
          {matchCount} {matchCount === 1 ? copy.cookOne : copy.cookMany}
        </p>
      </div>
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-5">
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="search-name">
            {copy.searchName}
            <input
              id="search-name"
              className={fieldClassName}
              value={filters.query}
              maxLength={cookQueryMaxLength}
              placeholder={copy.searchNamePlaceholder}
              onChange={(event) => onChange({ ...filters, query: event.target.value.slice(0, cookQueryMaxLength) })}
            />
          </label>
          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm text-ink">{copy.cuisine}</legend>
            <div className="flex flex-wrap gap-2">
              <FilterPill
                pressed={filters.cuisine === "any"}
                onClick={() => onChange({ ...filters, cuisine: "any" })}
              >
                {copy.any}
              </FilterPill>
              {cuisines.map((cuisine) => (
                <FilterPill
                  key={cuisine}
                  pressed={filters.cuisine.toLowerCase() === cuisine.toLowerCase()}
                  onClick={() => onChange({ ...filters, cuisine })}
                >
                  {cuisineLabelFor(copy, cuisine)}
                </FilterPill>
              ))}
            </div>
            <label className="mt-2 flex flex-col gap-2 text-sm text-ink" htmlFor="search-cuisine">
              {copy.typeCuisine}
              <input
                id="search-cuisine"
                className={fieldClassName}
                value={filters.cuisine === "any" ? "" : filters.cuisine}
                placeholder={copy.cuisinePlaceholder}
                onChange={(event) => {
                  const cuisine = event.target.value.trim();
                  onChange({ ...filters, cuisine: cuisine.length > 0 ? event.target.value : "any" });
                }}
              />
            </label>
          </fieldset>
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="search-city">
            {copy.city}
            <select
              id="search-city"
              className={fieldClassName}
              value={filters.zone}
              onChange={(event) => onChange({ ...filters, zone: event.target.value })}
            >
              <option value="any">{copy.anyCity}</option>
              {zones.map((zone) => (
                <option key={zone} value={zone}>
                  {cityLabel(copy, zone)}
                </option>
              ))}
            </select>
          </label>
          <PriceRange
            minPrice={filters.minPrice}
            maxPrice={filters.maxPrice}
            bounds={bounds}
            onChange={(minPrice, maxPrice) => onChange({ ...filters, minPrice, maxPrice })}
          />
          {filtersAreDefault(filters, bounds) ? null : (
            <button type="button" onClick={onClear} className={`${secondaryButtonClassName} w-fit`}>
              {copy.clearFilters}
            </button>
          )}
          {cta}
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm text-ink">
            {copy.date}
            {filters.date ? ` · ${formatDateKey(filters.date, locale)}` : ` · ${copy.anyDate}`}
          </p>
          <MonthCalendar
            today={today}
            value={filters.date}
            unavailable={unavailable}
            onChange={(date) => onChange({ ...filters, date: filters.date === date ? null : date })}
            legend={copy.redDates}
          />
        </div>
      </div>
    </section>
  );
}

function FilterPill({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`inline-flex h-11 items-center justify-center rounded-full px-4 text-sm font-medium ${
        pressed
          ? "bg-navy text-paper"
          : "border border-navy/15 bg-white text-navy transition duration-200 hover:border-navy"
      }`}
    >
      {children}
    </button>
  );
}
