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
  example: boolean;
};

const cookGrowth: ChartPoint[] = [
  { key: "2026-07", value: 12 },
  { key: "2026-08", value: 13 },
  { key: "2026-09", value: 15 },
  { key: "2026-10", value: 16 },
  { key: "2026-11", value: 18 },
  { key: "2026-12", value: 19 },
];

export const adminPlatformKpis = {
  hosts: 214,
  cooks: 19,
  meals: 1284,
  gmv: 98640,
  commission: 14796,
  repeatPct: 62,
  avgBasket: 77,
  growthPct: 19,
  growth: [
    { key: "2026-07", value: 142 },
    { key: "2026-08", value: 168 },
    { key: "2026-09", value: 191 },
    { key: "2026-10", value: 214 },
    { key: "2026-11", value: 246 },
    { key: "2026-12", value: 278 },
  ] satisfies ChartPoint[],
  cities: [
    { city: "Paris", cooks: 8 },
    { city: "Lyon", cooks: 4 },
    { city: "Bordeaux", cooks: 4 },
    { city: "Lille", cooks: 4 },
  ] satisfies CityShare[],
};

const demoHostKpis: HostKpis = {
  spentAll: 624,
  spentMonth: 186,
  meals: 8,
  nextMeal: null,
  weeks: [
    { key: "w1", value: 0 },
    { key: "w2", value: 72 },
    { key: "w3", value: 64 },
    { key: "w4", value: 0 },
    { key: "w5", value: 81 },
    { key: "w6", value: 69 },
    { key: "w7", value: 152 },
    { key: "w8", value: 186 },
  ],
  example: true,
};

export function platformKpis(listed: SampleCook[], hiddenIds: readonly string[] = []): PlatformKpis {
  const hidden = new Set(hiddenIds);
  const cooks = listed.filter((cook) => !hidden.has(cook.id));
  const meals = cooks.reduce((sum, cook) => sum + cook.completedOrders, 0);
  const rating =
    cooks.length === 0 ? 0 : cooks.reduce((sum, cook) => sum + cook.rating, 0) / cooks.length;
  const extraCities = [...new Set(cooks.map((cook) => cook.zone))]
    .filter((city) => !catalogZones.includes(city as (typeof catalogZones)[number]))
    .sort();
  const cities = [...catalogZones, ...extraCities].map((city) => ({
    city,
    cooks: cooks.filter((cook) => cook.zone === city).length,
  }));
  const growth = cookGrowth.map((point, index) =>
    index === cookGrowth.length - 1 ? { ...point, value: cooks.length } : point,
  );
  const previous = growth[growth.length - 4]?.value ?? cooks.length;
  const growthPct = previous === 0 ? 0 : Math.round(((cooks.length - previous) / previous) * 100);

  return {
    cooks: cooks.length,
    meals,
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

  if (paid.length === 0) {
    return demoHostKpis;
  }

  return {
    spentAll,
    spentMonth,
    meals: paid.length,
    nextMeal: next?.starts_at ?? null,
    weeks: weekSpend(paid, today),
    example: false,
  };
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
