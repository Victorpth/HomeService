import {
  cookHasDishInRange,
  isCookFreeOn,
  priceBounds,
  priceBoundsFromCooks,
  unavailableDateKeys,
  type SampleCook,
} from "@/lib/sample-cooks";
import { cuisineSearchText } from "@/lib/i18n/samples-zh";

export const cookQueryMaxLength = 80;

export type CookFilters = {
  query: string;
  cuisine: string;
  zone: string;
  minPrice: number;
  maxPrice: number;
  date: string | null;
};

export type PriceBounds = {
  min: number;
  max: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

export function defaultFiltersFor(cooks: SampleCook[]): CookFilters {
  const bounds = priceBoundsFromCooks(cooks);
  return {
    query: "",
    cuisine: "any",
    zone: "any",
    minPrice: bounds.min,
    maxPrice: bounds.max,
    date: null,
  };
}

export function filtersAreDefault(filters: CookFilters, bounds: PriceBounds = priceBounds) {
  return (
    normalizeCookQuery(filters.query).length === 0 &&
    filters.cuisine === "any" &&
    filters.zone === "any" &&
    filters.minPrice === bounds.min &&
    filters.maxPrice === bounds.max &&
    filters.date === null
  );
}

export function cookMatches(cook: SampleCook, filters: CookFilters, today: string) {
  const query = normalizeCookQuery(filters.query);
  const cuisine = filters.cuisine.trim().toLowerCase();

  if (query.length > 0 && !cookMatchesQuery(cook, query)) {
    return false;
  }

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

  if (filters.date && !isCookFreeOn(cook, filters.date, today)) {
    return false;
  }

  return true;
}

export function datesFullyBooked(cooks: SampleCook[], today: string) {
  const [first, ...rest] = cooks.map((cook) => new Set(unavailableDateKeys(cook, today)));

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
  const unavailable = datesFullyBooked(pool, today);
  const active =
    filters.date && unavailable.includes(filters.date) ? { ...filters, date: null } : filters;
  const matches = active.date
    ? pool.filter((cook) => isCookFreeOn(cook, active.date ?? "", today))
    : pool;

  return { active, unavailable, matches };
}

export function availablePath(filters: CookFilters, page = 1, bounds: PriceBounds = priceBounds) {
  const params = new URLSearchParams();
  const query = normalizeCookQuery(filters.query);
  const cuisine = filters.cuisine.trim();

  if (query.length > 0) {
    params.set("q", query);
  }

  if (cuisine !== "any" && cuisine.length > 0) {
    params.set("cuisine", cuisine);
  }

  if (filters.zone !== "any") {
    params.set("zone", filters.zone);
  }

  if (filters.minPrice !== bounds.min) {
    params.set("min", String(filters.minPrice));
  }

  if (filters.maxPrice !== bounds.max) {
    params.set("max", String(filters.maxPrice));
  }

  if (filters.date) {
    params.set("date", filters.date);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const search = params.toString();
  return search ? `/available?${search}` : "/available";
}

export function filtersFromSearchParams(
  params: SearchParams,
  zones: readonly string[],
  bounds: PriceBounds = priceBounds,
): CookFilters {
  const query = normalizeCookQuery(readQuery(params.q));
  const cuisine = readQuery(params.cuisine);
  const zone = readQuery(params.zone);
  const minPrice = readPrice(readQuery(params.min), bounds.min, bounds);
  const maxPrice = readPrice(readQuery(params.max), bounds.max, bounds);
  const [low, high] = minPrice <= maxPrice ? [minPrice, maxPrice] : [maxPrice, minPrice];

  return {
    query,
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

export function normalizeCookQuery(value: string) {
  return value.trim().replace(/\s+/g, " ").slice(0, cookQueryMaxLength);
}

function cookMatchesQuery(cook: SampleCook, query: string) {
  const needle = query.toLowerCase();
  const haystacks = [cook.name, ...cook.dishes.flatMap((dish) => [dish.name, dish.nameZh])];
  return haystacks.some((text) => text.toLowerCase().includes(needle));
}

function readQuery(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() ?? "";
}

function readPrice(value: string, fallback: number, bounds: PriceBounds) {
  if (!/^\d+$/.test(value)) {
    return fallback;
  }

  const price = Number(value);
  if (price < bounds.min || price > bounds.max) {
    return fallback;
  }

  return price;
}
