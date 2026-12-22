import {
  cookHasDishInRange,
  isCookFreeOn,
  priceBounds,
  unavailableDateKeys,
  type SampleCook,
} from "@/lib/sample-cooks";
import { cuisineSearchText } from "@/lib/i18n/samples-zh";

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

type SearchParams = Record<string, string | string[] | undefined>;

export function filtersAreDefault(filters: CookFilters) {
  return (
    filters.cuisine === "any" &&
    filters.zone === "any" &&
    filters.minPrice === priceBounds.min &&
    filters.maxPrice === priceBounds.max &&
    filters.date === null
  );
}

export function cookMatches(cook: SampleCook, filters: CookFilters, today: string) {
  const cuisine = filters.cuisine.trim().toLowerCase();

  if (
    cuisine !== "any" &&
    !cook.cuisine.toLowerCase().includes(cuisine) &&
    !cuisineSearchText(cook.cuisine).toLowerCase().includes(cuisine)
  ) {
    return false;
  }

  if (filters.zone !== "any" && cook.zone !== filters.zone) {
    return false;
  }

  if (!cookHasDishInRange(cook, filters.minPrice, filters.maxPrice)) {
    return false;
  }

  if (filters.date && !isCookFreeOn(cook.id, filters.date, today)) {
    return false;
  }

  return true;
}

export function datesFullyBooked(cookIds: string[], today: string) {
  const [first, ...rest] = cookIds.map((cookId) => new Set(unavailableDateKeys(cookId, today)));

  if (!first) {
    return [];
  }

  return [...first].filter((date) => date >= today && rest.every((dates) => dates.has(date)));
}

export function resolveFilters(
  filters: CookFilters,
  today: string,
  cooks: SampleCook[],
  hiddenIds: readonly string[] = [],
) {
  const hidden = new Set(hiddenIds);
  const pool = cooks.filter(
    (cook) => !hidden.has(cook.id) && cookMatches(cook, { ...filters, date: null }, today),
  );
  const unavailable = datesFullyBooked(
    pool.map((cook) => cook.id),
    today,
  );
  const active =
    filters.date && unavailable.includes(filters.date) ? { ...filters, date: null } : filters;
  const matches = active.date
    ? pool.filter((cook) => isCookFreeOn(cook.id, active.date ?? "", today))
    : pool;

  return { active, unavailable, matches };
}

export function availablePath(filters: CookFilters, page = 1) {
  const params = new URLSearchParams();
  const cuisine = filters.cuisine.trim();

  if (cuisine !== "any" && cuisine.length > 0) {
    params.set("cuisine", cuisine);
  }

  if (filters.zone !== "any") {
    params.set("zone", filters.zone);
  }

  if (filters.minPrice !== priceBounds.min) {
    params.set("min", String(filters.minPrice));
  }

  if (filters.maxPrice !== priceBounds.max) {
    params.set("max", String(filters.maxPrice));
  }

  if (filters.date) {
    params.set("date", filters.date);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const query = params.toString();
  return query ? `/available?${query}` : "/available";
}

export function filtersFromSearchParams(params: SearchParams, zones: readonly string[]): CookFilters {
  const cuisine = readQuery(params.cuisine);
  const zone = readQuery(params.zone);
  const minPrice = readPrice(readQuery(params.min), priceBounds.min);
  const maxPrice = readPrice(readQuery(params.max), priceBounds.max);
  const [low, high] = minPrice <= maxPrice ? [minPrice, maxPrice] : [maxPrice, minPrice];

  return {
    cuisine: cuisine.length > 0 ? cuisine : "any",
    zone: zones.includes(zone) ? zone : "any",
    minPrice: low,
    maxPrice: high,
    date: /^\d{4}-\d{2}-\d{2}$/.test(readQuery(params.date)) ? readQuery(params.date) : null,
  };
}

export function pageFromSearchParams(params: SearchParams) {
  const raw = readQuery(params.page);
  if (!/^\d+$/.test(raw)) {
    return 1;
  }

  const page = Number(raw);
  return page >= 1 && page <= 100 ? page : 1;
}

function readQuery(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() ?? "";
}

function readPrice(value: string, fallback: number) {
  if (!/^\d+$/.test(value)) {
    return fallback;
  }

  const price = Number(value);
  if (price < priceBounds.min || price > priceBounds.max) {
    return fallback;
  }

  return price;
}
