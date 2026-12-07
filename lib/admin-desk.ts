import "server-only";

import { createClient } from "@/lib/supabase/server";

export type DeskReport = {
  id: string;
  reason: string;
  createdAt: string;
  targetId: string | null;
  catalogKey: string | null;
  reporterName: string;
  targetName: string;
  targetRole: "host" | "cook";
  suspended: boolean;
};

export type DeskReview = {
  id: string;
  rating: number;
  comment: string;
  status: "visible" | "hidden";
  createdAt: string;
  cookName: string;
  hostName: string;
};

export type AdminDesk = {
  hosts: number;
  cooks: number;
  pending: number;
  commission: number;
  reports: DeskReport[];
  reviews: DeskReview[];
};

export async function readAdminDesk() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_desk");

  if (error) {
    return null;
  }

  return parseDesk(data);
}

function parseDesk(value: unknown): AdminDesk | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const desk = value as Record<string, unknown>;
  const hosts = count(desk.hosts);
  const cooks = count(desk.cooks);
  const pending = count(desk.pending);
  const commission = count(desk.commission);
  const reports = list(desk.reports, parseReport);
  const reviews = list(desk.reviews, parseReview);

  if (
    hosts === null ||
    cooks === null ||
    pending === null ||
    commission === null ||
    !reports ||
    !reviews
  ) {
    return null;
  }

  return { hosts, cooks, pending, commission, reports, reviews };
}

function count(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(number) || number < 0) {
    return null;
  }

  return number;
}

function list<T>(value: unknown, read: (item: unknown) => T | null) {
  if (!Array.isArray(value)) {
    return null;
  }

  const items: T[] = [];

  for (const item of value) {
    const parsed = read(item);
    if (!parsed) {
      return null;
    }
    items.push(parsed);
  }

  return items;
}

function parseReport(value: unknown): DeskReport | null {
  if (!record(value)) {
    return null;
  }

  const role = value.target_role;
  const targetId = value.target_id;
  const catalogKey = value.catalog_key;
  if (role !== "host" && role !== "cook") {
    return null;
  }

  if (targetId !== null && typeof targetId !== "string") {
    return null;
  }

  if (catalogKey !== null && typeof catalogKey !== "string") {
    return null;
  }

  if (typeof targetId !== "string" && typeof catalogKey !== "string") {
    return null;
  }

  if (
    typeof value.id !== "string" ||
    typeof value.reason !== "string" ||
    typeof value.created_at !== "string" ||
    typeof value.reporter_name !== "string" ||
    typeof value.target_name !== "string" ||
    typeof value.suspended !== "boolean"
  ) {
    return null;
  }

  return {
    id: value.id,
    reason: value.reason,
    createdAt: value.created_at,
    targetId: typeof targetId === "string" ? targetId : null,
    catalogKey: typeof catalogKey === "string" ? catalogKey : null,
    reporterName: value.reporter_name,
    targetName: value.target_name,
    targetRole: role,
    suspended: value.suspended,
  };
}

function parseReview(value: unknown): DeskReview | null {
  if (!record(value)) {
    return null;
  }

  const rating = typeof value.rating === "number" ? value.rating : Number(value.rating);
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return null;
  }

  if (value.status !== "visible" && value.status !== "hidden") {
    return null;
  }

  if (
    typeof value.id !== "string" ||
    typeof value.comment !== "string" ||
    typeof value.created_at !== "string" ||
    typeof value.cook_name !== "string" ||
    typeof value.host_name !== "string"
  ) {
    return null;
  }

  return {
    id: value.id,
    rating,
    comment: value.comment,
    status: value.status,
    createdAt: value.created_at,
    cookName: value.cook_name,
    hostName: value.host_name,
  };
}

function record(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}
