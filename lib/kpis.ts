import { addMonthsKey, dateKeyInParis } from "@/lib/calendar";
import { catalogZones, type SampleCook } from "@/lib/sample-cooks";

export type ChartPoint = {
  key: string;
  value: number;
};

export type CityShare = {
  city: string;
  cooks: number;
};

export type PlatformKpis = {
  cooks: number;
  meals: number;
  rating: number;
  growthPct: number;
  growth: ChartPoint[];
  cities: CityShare[];
};

export type HostKpis = {
  spentAll: number;
  spentMonth: number;
  meals: number;
  nextMeal: string | null;
  weeks: ChartPoint[];
};

export function platformKpis(
  listed: SampleCook[],
  hiddenIds: readonly string[] = [],
  facts: {
    today?: string;
    createdAtById?: ReadonlyMap<string, string>;
    finishedMeals?: number;
  } = {},
): PlatformKpis {
  const hidden = new Set(hiddenIds);
  const cooks = listed.filter((cook) => !hidden.has(cook.id));
  const today = facts.today ?? dateKeyInParis();
  const createdAtById = facts.createdAtById ?? new Map<string, string>();
  const rated = cooks.filter((cook) => cook.rating > 0);
  const rating =
    rated.length === 0 ? 0 : rated.reduce((sum, cook) => sum + cook.rating, 0) / rated.length;
  const extraCities = [...new Set(cooks.map((cook) => cook.zone))]
    .filter((city) => !catalogZones.includes(city as (typeof catalogZones)[number]))
    .sort();
  const cities = [...catalogZones, ...extraCities].map((city) => ({
    city,
    cooks: cooks.filter((cook) => cook.zone === city).length,
  }));
  const growth = cookGrowth(cooks, createdAtById, today);
  const previous = growth[growth.length - 4]?.value ?? 0;
  const current = growth[growth.length - 1]?.value ?? cooks.length;
  const growthPct =
    previous === 0 ? (current === 0 ? 0 : 100) : Math.round(((current - previous) / previous) * 100);

  return {
    cooks: cooks.length,
    meals: facts.finishedMeals ?? 0,
    rating: Math.round(rating * 10) / 10,
    growthPct,
    growth,
    cities,
  };
}

export function readHostKpis(
  rows: { status: string; total_eur: number; starts_at: string }[],
  today: string,
): HostKpis {
  const paid = rows.filter((row) => row.status === "paid" || row.status === "fulfilled" || row.status === "finished");
  const monthStart = `${today.slice(0, 7)}-01`;
  const spentAll = paid.reduce((sum, row) => sum + row.total_eur, 0);
  const spentMonth = paid
    .filter((row) => row.starts_at.slice(0, 10) >= monthStart)
    .reduce((sum, row) => sum + row.total_eur, 0);
  const next = rows
    .filter(
      (row) =>
        row.starts_at.slice(0, 10) >= today &&
        (row.status === "requested" ||
          row.status === "accepted" ||
          row.status === "paid" ||
          row.status === "fulfilled"),
    )
    .sort((left, right) => left.starts_at.localeCompare(right.starts_at))[0];

  return {
    spentAll,
    spentMonth,
    meals: paid.length,
    nextMeal: next?.starts_at ?? null,
    weeks: weekSpend(paid, today),
  };
}

function cookGrowth(
  cooks: SampleCook[],
  createdAtById: ReadonlyMap<string, string>,
  today: string,
): ChartPoint[] {
  const currentMonth = today.slice(0, 7);
  const months = Array.from({ length: 6 }, (_, index) => addMonthsKey(`${currentMonth}-01`, index - 5).slice(0, 7));

  return months.map((month) => ({
    key: month,
    value: cooks.filter((cook) => {
      const created = createdAtById.get(cook.id);
      if (!created) {
        return month === currentMonth;
      }

      return created.slice(0, 7) <= month;
    }).length,
  }));
}

function weekSpend(rows: { total_eur: number; starts_at: string }[], today: string): ChartPoint[] {
  const end = startOfWeek(today);
  return Array.from({ length: 8 }, (_, index) => {
    const start = addDays(end, (index - 7) * 7);
    const stop = addDays(start, 7);
    const value = rows
      .filter((row) => {
        const day = row.starts_at.slice(0, 10);
        return day >= start && day < stop;
      })
      .reduce((sum, row) => sum + row.total_eur, 0);

    return { key: start, value };
  });
}

function startOfWeek(day: string) {
  const date = new Date(`${day}T00:00:00Z`);
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() - weekday + 1);
  return date.toISOString().slice(0, 10);
}

function addDays(day: string, count: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
