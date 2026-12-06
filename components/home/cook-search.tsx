"use client";

import { MonthCalendar } from "@/components/home/month-calendar";
import { PriceRange } from "@/components/home/price-range";
import { fieldClassName, secondaryButtonClassName } from "@/components/styles";
import { formatDateKey } from "@/lib/calendar";
import { priceBounds, sampleCuisines, sampleZones } from "@/lib/sample-cooks";

export type CookFilters = {
  cuisine: string;
  zone: string;
  minPrice: number;
  maxPrice: number;
  date: string | null;
};

export const defaultCookFilters: CookFilters = {
  cuisine: "any",
  zone: "any",
  minPrice: priceBounds.min,
  maxPrice: priceBounds.max,
  date: null,
};

export function filtersAreDefault(filters: CookFilters) {
  return (
    filters.cuisine === "any" &&
    filters.zone === "any" &&
    filters.minPrice === priceBounds.min &&
    filters.maxPrice === priceBounds.max &&
    filters.date === null
  );
}

export function CookSearch({
  today,
  filters,
  unavailable,
  matchCount,
  onChange,
  onClear,
}: {
  today: string;
  filters: CookFilters;
  unavailable: string[];
  matchCount: number;
  onChange: (filters: CookFilters) => void;
  onClear: () => void;
}) {
  return (
    <section aria-label="Search cooks" className="rounded-3xl bg-white p-5 text-ink shadow-[0_24px_60px_-28px_rgba(30,42,58,0.55)] sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold tracking-tight text-navy">Search cooks</h2>
          <p className="text-sm text-muted">Cuisine, area, price, and a date.</p>
        </div>
        <p className="text-sm font-medium text-navy" aria-live="polite">
          {matchCount} {matchCount === 1 ? "cook" : "cooks"}
        </p>
      </div>
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-5">
          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm text-ink">Cuisine</legend>
            <div className="flex flex-wrap gap-2">
              <FilterPill
                pressed={filters.cuisine === "any"}
                onClick={() => onChange({ ...filters, cuisine: "any" })}
              >
                Any
              </FilterPill>
              {sampleCuisines.map((cuisine) => (
                <FilterPill
                  key={cuisine}
                  pressed={filters.cuisine.toLowerCase() === cuisine.toLowerCase()}
                  onClick={() => onChange({ ...filters, cuisine })}
                >
                  {cuisine}
                </FilterPill>
              ))}
            </div>
            <label className="mt-2 flex flex-col gap-2 text-sm text-ink" htmlFor="search-cuisine">
              Or type a cuisine
              <input
                id="search-cuisine"
                className={fieldClassName}
                value={filters.cuisine === "any" ? "" : filters.cuisine}
                placeholder="Lebanese, Vietnamese, Indian…"
                onChange={(event) => {
                  const cuisine = event.target.value.trim();
                  onChange({ ...filters, cuisine: cuisine.length > 0 ? event.target.value : "any" });
                }}
              />
            </label>
          </fieldset>
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="search-area">
            Area
            <select
              id="search-area"
              className={fieldClassName}
              value={filters.zone}
              onChange={(event) => onChange({ ...filters, zone: event.target.value })}
            >
              <option value="any">Any area</option>
              {sampleZones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
            </select>
          </label>
          <PriceRange
            minPrice={filters.minPrice}
            maxPrice={filters.maxPrice}
            onChange={(minPrice, maxPrice) => onChange({ ...filters, minPrice, maxPrice })}
          />
          {filtersAreDefault(filters) ? null : (
            <button type="button" onClick={onClear} className={`${secondaryButtonClassName} w-fit`}>
              Clear filters
            </button>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm text-ink">
            Date{filters.date ? ` · ${formatDateKey(filters.date)}` : " · Any date"}
          </p>
          <MonthCalendar
            today={today}
            value={filters.date}
            unavailable={unavailable}
            onChange={(date) => onChange({ ...filters, date: filters.date === date ? null : date })}
            legend="Red dates are fully booked."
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
        pressed ? "bg-navy text-paper" : "border border-navy/15 bg-white text-navy"
      }`}
    >
      {children}
    </button>
  );
}
