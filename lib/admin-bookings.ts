import "server-only";

import { bookingPageSize, type BookingStatus } from "@/lib/bookings";
import { isUuid, readPage } from "@/lib/cook-profile";
import { createClient } from "@/lib/supabase/server";

export const bookingColumns = [
  "created",
  "meal",
  "host",
  "cook",
  "dish",
  "city",
  "cuisine",
  "status",
  "guests",
  "total",
  "commission",
] as const;

export type BookingColumn = (typeof bookingColumns)[number];

export const bookingSorts = ["created_desc", "created_asc", "meal_desc", "meal_asc", "total_desc", "total_asc"] as const;

export type BookingSort = (typeof bookingSorts)[number];

export type AdminBookingRow = {
  id: string;
  createdAt: string;
  startsAt: string;
  hostName: string;
  cookName: string;
  dishName: string;
  dishNameZh: string | null;
  city: string;
  cuisine: string;
  status: BookingStatus;
  guests: number;
  totalEur: number;
  commissionEur: number;
};

export type AdminBookingFilters = {
  q: string;
  status: BookingStatus | "all";
  sort: BookingSort;
  columns: BookingColumn[];
  page: number;
};

export type AdminBookingPage = {
  total: number;
  rows: AdminBookingRow[];
};

const statuses: BookingStatus[] = [
  "requested",
  "accepted",
  "paid",
  "fulfilled",
  "finished",
  "declined",
  "cancelled",
];

export function readAdminBookingFilters(params: {
  q?: string | string[];
  status?: string | string[];
  sort?: string | string[];
  cols?: string | string[];
  book?: string | string[];
}): AdminBookingFilters {
  const statusValue = first(params.status);
  const sortValue = first(params.sort);
  const columns = readColumns(params.cols);

  return {
    q: cleanQuery(first(params.q)),
    status: statuses.includes(statusValue as BookingStatus) ? (statusValue as BookingStatus) : "all",
    sort: bookingSorts.includes(sortValue as BookingSort) ? (sortValue as BookingSort) : "created_desc",
    columns,
    page: readPage(params.book),
  };
}

export function bookingQuery(filters: AdminBookingFilters, page = filters.page) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.sort !== "created_desc") params.set("sort", filters.sort);
  if (filters.columns.length !== bookingColumns.length) params.set("cols", filters.columns.join(","));
  if (page > 1) params.set("book", String(page));
  return params.toString();
}

export async function readAdminBookings(
  filters: AdminBookingFilters,
  pageSize = bookingPageSize,
): Promise<AdminBookingPage | null> {
  const supabase = await createClient();
  const matches = filters.q ? await matchingIds(filters.q) : null;
  let query = supabase
    .from("bookings")
    .select(
      "id, created_at, starts_at, guests, status, total_eur, commission_eur, address, host:profiles!bookings_host_id_fkey(full_name), cook:cooks!bookings_cook_id_fkey(full_name, zone, cuisine_origin), dish:dishes!bookings_dish_id_fkey(name, name_zh)",
      { count: "exact" },
    );

  if (filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (matches) {
    query = query.or(matches);
  }

  const order = sortOrder(filters.sort);
  query = query.order(order.column, { ascending: order.ascending }).order("id", { ascending: false });

  const from = (filters.page - 1) * pageSize;
  const { data, error, count } = await query.range(from, from + pageSize - 1);

  if (error || !data || count === null) {
    return null;
  }

  return {
    total: count,
    rows: data.map(parseRow).filter((row): row is AdminBookingRow => row !== null),
  };
}

export async function readAdminBookingsForExport(filters: AdminBookingFilters) {
  const page = await readAdminBookings({ ...filters, page: 1 }, 1000);
  return page;
}

async function matchingIds(q: string) {
  const supabase = await createClient();
  const pattern = `%${q}%`;
  const [profiles, cooks, dishes, dishesZh] = await Promise.all([
    supabase.from("profiles").select("id").ilike("full_name", pattern).limit(80),
    supabase.from("cooks").select("id").ilike("full_name", pattern).limit(80),
    supabase.from("dishes").select("id").ilike("name", pattern).limit(80),
    supabase.from("dishes").select("id").ilike("name_zh", pattern).limit(80),
  ]);

  const hostIds = ids(profiles.data);
  const cookIds = [...new Set([...ids(cooks.data), ...hostIds])];
  const dishIds = [...new Set([...ids(dishes.data), ...ids(dishesZh.data)])];
  const parts = [`address.ilike.%${q}%`];

  if (hostIds.length > 0) {
    parts.push(`host_id.in.(${hostIds.join(",")})`);
  }
  if (cookIds.length > 0) {
    parts.push(`cook_id.in.(${cookIds.join(",")})`);
  }
  if (dishIds.length > 0) {
    parts.push(`dish_id.in.(${dishIds.join(",")})`);
  }

  return parts.join(",");
}

function ids(rows: { id?: unknown }[] | null) {
  return (rows ?? [])
    .map((row) => row.id)
    .filter((id): id is string => typeof id === "string" && isUuid(id));
}

function parseRow(value: unknown): AdminBookingRow | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;
  const host = related(row.host);
  const cook = related(row.cook);
  const dish = related(row.dish);
  const status = statuses.find((item) => item === row.status);

  if (
    typeof row.id !== "string" ||
    typeof row.created_at !== "string" ||
    typeof row.starts_at !== "string" ||
    !status ||
    typeof row.guests !== "number"
  ) {
    return null;
  }

  return {
    id: row.id,
    createdAt: row.created_at,
    startsAt: row.starts_at,
    hostName: text(host?.full_name),
    cookName: text(cook?.full_name),
    dishName: text(dish?.name),
    dishNameZh: text(dish?.name_zh) || null,
    city: text(cook?.zone),
    cuisine: text(cook?.cuisine_origin),
    status,
    guests: row.guests,
    totalEur: money(row.total_eur),
    commissionEur: money(row.commission_eur),
  };
}

function related(value: unknown) {
  const item = Array.isArray(value) ? value[0] : value;
  if (!item || typeof item !== "object") {
    return null;
  }

  return item as Record<string, unknown>;
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function money(value: unknown) {
  const amount = typeof value === "number" ? value : Number(value);
  return Number.isFinite(amount) ? Math.round(amount) : 0;
}

function sortOrder(sort: BookingSort) {
  if (sort === "created_asc") return { column: "created_at", ascending: true };
  if (sort === "meal_desc") return { column: "starts_at", ascending: false };
  if (sort === "meal_asc") return { column: "starts_at", ascending: true };
  if (sort === "total_desc") return { column: "total_eur", ascending: false };
  if (sort === "total_asc") return { column: "total_eur", ascending: true };
  return { column: "created_at", ascending: false };
}

function readColumns(value: string | string[] | undefined): BookingColumn[] {
  const raw = Array.isArray(value) ? value.join(",") : (value ?? "");
  if (!raw) {
    return [...bookingColumns];
  }

  const selected = raw
    .split(",")
    .filter((item): item is BookingColumn => bookingColumns.includes(item as BookingColumn));

  return selected.length > 0 ? selected : [...bookingColumns];
}

function cleanQuery(value: string) {
  return value.replace(/[%_,.()]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}
