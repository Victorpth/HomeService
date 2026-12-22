import "server-only";

import {
  dashboardCuisines,
  type AdminDashboard,
  type DashboardCuisine,
  type DashboardDay,
} from "@/lib/admin-dashboard-types";
import { addDaysKey, dateKeyInParis } from "@/lib/calendar";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const cuisineWeights: { cuisine: DashboardCuisine; weight: number }[] = [
  { cuisine: "French", weight: 26 },
  { cuisine: "Italian", weight: 18 },
  { cuisine: "Japanese", weight: 14 },
  { cuisine: "Indian", weight: 12 },
  { cuisine: "Chinese", weight: 10 },
  { cuisine: "Mexican", weight: 8 },
  { cuisine: "Lebanese", weight: 7 },
  { cuisine: "Thai", weight: 5 },
];

export type { AdminDashboard, DashboardDay, DashboardCuisine };

export function readDashboardRange(
  fromValue: string | string[] | undefined,
  toValue: string | string[] | undefined,
  today = dateKeyInParis(),
) {
  const fallbackFrom = addDaysKey(today, -29);
  const from = readDate(fromValue) ?? fallbackFrom;
  const to = readDate(toValue) ?? today;

  if (from > to) {
    return { from: to, to: from };
  }

  return { from, to };
}

export function readAdminDashboard(from: string, to: string): AdminDashboard {
  const daily = eachDay(from, to).map((day) => dayFigures(day));
  const meals = daily.reduce((sum, day) => sum + day.meals, 0);
  const volume = daily.reduce((sum, day) => sum + day.volume, 0);
  const groupedByMonth = daily.length > 45;

  return {
    from,
    to,
    meals,
    volume,
    commission: Math.round(volume * 0.15),
    cuisines: cuisineSplit(meals, from),
    days: groupedByMonth ? groupByMonth(daily) : daily,
    groupedByMonth,
  };
}

function readDate(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !datePattern.test(raw)) {
    return null;
  }

  return raw;
}

function eachDay(from: string, to: string) {
  const days: string[] = [];
  let current = from;

  while (current <= to && days.length < 800) {
    days.push(current);
    current = addDaysKey(current, 1);
  }

  return days;
}

function dayFigures(day: string): DashboardDay {
  const seed = hash(day);
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  const weekend = weekday === 0 || weekday === 6;
  const meals = 6 + (seed % 5) + (weekend ? 3 : 0);
  const basket = 68 + (seed % 17);

  return {
    day,
    meals,
    volume: meals * basket,
  };
}

function cuisineSplit(meals: number, from: string) {
  const shift = hash(from) % cuisineWeights.length;
  const weights = cuisineWeights.map((_, index) => {
    return cuisineWeights[(index + shift) % cuisineWeights.length];
  });
  const totalWeight = weights.reduce((sum, item) => sum + item.weight, 0);
  let used = 0;

  return dashboardCuisines.map((cuisine) => {
    const item = weights.find((entry) => entry.cuisine === cuisine) ?? weights[0];
    const count = Math.round((meals * item.weight) / totalWeight);
    used += count;
    return { cuisine, count };
  }).map((row, index, rows) => {
    if (index !== rows.length - 1) {
      return row;
    }

    return { ...row, count: Math.max(0, row.count + (meals - used)) };
  });
}

function groupByMonth(days: DashboardDay[]) {
  const months = new Map<string, DashboardDay>();

  for (const day of days) {
    const key = day.day.slice(0, 7);
    const current = months.get(key) ?? { day: key, meals: 0, volume: 0 };
    current.meals += day.meals;
    current.volume += day.volume;
    months.set(key, current);
  }

  return [...months.values()];
}

function hash(value: string) {
  let total = 0;
  for (const char of value) {
    total = (total * 31 + char.charCodeAt(0)) % 997;
  }
  return total;
}
