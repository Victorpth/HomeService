import "server-only";

import type { AdminDashboard, DashboardDay } from "@/lib/admin-dashboard-types";
import { addDaysKey, dateKeyInParis } from "@/lib/calendar";
import { createClient } from "@/lib/supabase/server";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const liveStatuses = ["requested", "accepted", "paid", "fulfilled", "finished"] as const;
const livePageSize = 1000;
const livePageLimit = 20;

const cuisineNames: Record<string, string> = {
  french: "French",
  italian: "Italian",
  japanese: "Japanese",
  indian: "Indian",
  chinese: "Chinese",
  mexican: "Mexican",
  lebanese: "Lebanese",
  thai: "Thai",
  vietnamese: "Vietnamese",
  mediterranean: "Mediterranean",
  middle_eastern: "Middle Eastern",
  american: "American",
  other: "Other",
};

export type { AdminDashboard, DashboardDay };

type LiveBooking = {
  createdAt: string;
  totalEur: number;
  commissionEur: number;
  cuisine: string;
};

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

export async function readAdminDashboard(from: string, to: string): Promise<AdminDashboard | null> {
  const live = await readLiveBookings(from, to);
  if (!live) {
    return null;
  }

  const daily = eachDay(from, to).map((day) => ({ day, meals: 0, volume: 0 }));
  const cuisineCounts = new Map<string, number>();
  let meals = 0;
  let volume = 0;
  let commission = 0;

  for (const booking of live) {
    const dayKey = dateKeyInParis(new Date(booking.createdAt));
    const day = daily.find((item) => item.day === dayKey);
    if (!day) {
      continue;
    }

    day.meals += 1;
    day.volume += booking.totalEur;
    meals += 1;
    volume += booking.totalEur;
    commission += booking.commissionEur;
    cuisineCounts.set(booking.cuisine, (cuisineCounts.get(booking.cuisine) ?? 0) + 1);
  }

  const groupedByMonth = daily.length > 45;

  return {
    from,
    to,
    meals,
    volume,
    commission,
    cuisines: [...cuisineCounts.entries()]
      .map(([cuisine, count]) => ({ cuisine, count }))
      .sort((left, right) => right.count - left.count || left.cuisine.localeCompare(right.cuisine)),
    days: groupedByMonth ? groupByMonth(daily) : daily,
    groupedByMonth,
  };
}

async function readLiveBookings(from: string, to: string): Promise<LiveBooking[] | null> {
  const supabase = await createClient();
  const rows: LiveBooking[] = [];

  for (let page = 0; page < livePageLimit; page += 1) {
    const offset = page * livePageSize;
    const { data, error } = await supabase
      .from("bookings")
      .select("created_at, total_eur, commission_eur, status, cooks(cuisine_origin)")
      .in("status", [...liveStatuses])
      .gte("created_at", `${addDaysKey(from, -1)}T00:00:00.000Z`)
      .lt("created_at", `${addDaysKey(to, 2)}T00:00:00.000Z`)
      .order("created_at", { ascending: true })
      .range(offset, offset + livePageSize - 1);

    if (error || !data) {
      return null;
    }

    for (const row of data) {
      const createdAt = typeof row.created_at === "string" ? row.created_at : "";
      const day = createdAt ? dateKeyInParis(new Date(createdAt)) : "";
      if (!day || day < from || day > to) {
        continue;
      }

      rows.push({
        createdAt,
        totalEur: money(row.total_eur),
        commissionEur: money(row.commission_eur),
        cuisine: cuisineFromCook(row.cooks),
      });
    }

    if (data.length < livePageSize) {
      break;
    }
  }

  return rows;
}

function cuisineFromCook(value: unknown) {
  const cook = Array.isArray(value) ? value[0] : value;
  if (!cook || typeof cook !== "object" || !("cuisine_origin" in cook)) {
    return "Other";
  }

  const origin = cook.cuisine_origin;
  if (typeof origin !== "string") {
    return "Other";
  }

  return cuisineNames[origin] ?? origin;
}

function money(value: unknown) {
  const amount = typeof value === "number" ? value : Number(value);
  return Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : 0;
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
