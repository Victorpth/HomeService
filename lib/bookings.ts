import { isUuid } from "@/lib/cook-profile";
import { addDaysKey, dateKeyInParis } from "@/lib/calendar";
import { readOptionalText } from "@/lib/localized-text";

export const bookingPageSize = 20;

export const mealTimes = [
  { value: "12:00", label: "12:00" },
  { value: "19:00", label: "19:00" },
] as const;

export const bookingServices = [
  { value: "cooking_only", label: "Cooking only" },
  { value: "cooking_and_groceries", label: "Cooking and groceries" },
] as const;

const statuses = [
  "requested",
  "accepted",
  "paid",
  "fulfilled",
  "finished",
  "declined",
  "cancelled",
] as const;

export type BookingStatus = (typeof statuses)[number];
export type BookingService = (typeof bookingServices)[number]["value"];
export type MealTime = (typeof mealTimes)[number]["value"];

export type BookingRow = {
  id: string;
  status: BookingStatus;
  startsAt: string;
  guests: number;
  service: BookingService;
  address: string;
  note: string;
  totalEur: number;
  netEur: number;
  dishName: string;
  dishNameZh: string | null;
  otherName: string;
  hasReview: boolean;
};

export type OrderSummary = {
  allCount: number;
  allNet: number;
  monthCount: number;
  monthNet: number;
  weekCount: number;
  weekNet: number;
  weeks: { start: string; net: number }[];
};

const statusLabels: Record<BookingStatus, string> = {
  requested: "Requested",
  accepted: "Accepted",
  paid: "Paid",
  fulfilled: "Meal done",
  finished: "Finished",
  declined: "Declined",
  cancelled: "Cancelled",
};

export function bookingStatusLabel(status: BookingStatus) {
  return statusLabels[status];
}

export function serviceLabel(service: BookingService) {
  return bookingServices.find((item) => item.value === service)?.label ?? service;
}

export function formatWhen(value: string, locale = "en") {
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date(value));
}

export function formatWeekLabel(start: string) {
  const [year, month, day] = start.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function formatWeekLabelFor(start: string, locale = "en") {
  const [year, month, day] = start.split("-").map(Number);
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function mealCount(count: number) {
  return count === 1 ? "1 meal" : `${count} meals`;
}

export function parisDateTimeToIso(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !mealTimes.some((item) => item.value === time)) {
    return null;
  }

  const today = dateKeyInParis();
  if (date < today || date > addDaysKey(today, 120)) {
    return null;
  }

  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Paris",
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(utcGuess));
  const pick = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const hourPart = pick("hour") % 24;
  const asUtc = Date.UTC(pick("year"), pick("month") - 1, pick("day"), hourPart, pick("minute"));
  return new Date(utcGuess - (asUtc - utcGuess)).toISOString();
}

export function readOrderSummary(value: unknown): OrderSummary | null {
  if (!isRecord(value)) {
    return null;
  }

  const weeks = Array.isArray(value.weeks)
    ? value.weeks.flatMap((week) => {
        if (
          !isRecord(week) ||
          typeof week.start !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(week.start) ||
          !isInt(week.net) ||
          week.net < 0
        ) {
          return [];
        }

        return [{ start: week.start, net: week.net }];
      })
    : null;

  if (
    !weeks ||
    weeks.length !== (Array.isArray(value.weeks) ? value.weeks.length : -1) ||
    !isInt(value.all_count) ||
    !isInt(value.all_net) ||
    !isInt(value.month_count) ||
    !isInt(value.month_net) ||
    !isInt(value.week_count) ||
    !isInt(value.week_net)
  ) {
    return null;
  }

  return {
    allCount: value.all_count,
    allNet: value.all_net,
    monthCount: value.month_count,
    monthNet: value.month_net,
    weekCount: value.week_count,
    weekNet: value.week_net,
    weeks,
  };
}

export function readBookingRows(value: unknown) {
  if (!Array.isArray(value)) {
    return null;
  }

  const rows = value.flatMap((row) => {
    const booking = readBookingRow(row);
    return booking ? [booking] : [];
  });

  if (rows.length !== value.length) {
    return null;
  }

  const total = rows[0] ? readTotal(value[0]) : 0;
  return { rows, total };
}

function readBookingRow(value: unknown): BookingRow | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !isUuid(value.id) ||
    !isStatus(value.status) ||
    typeof value.starts_at !== "string" ||
    !isInt(value.guests) ||
    !isService(value.service) ||
    typeof value.address !== "string" ||
    typeof value.note !== "string" ||
    !isInt(value.total_eur) ||
    !isInt(value.net_eur) ||
    typeof value.dish_name !== "string" ||
    typeof value.other_name !== "string" ||
    typeof value.has_review !== "boolean"
  ) {
    return null;
  }

  return {
    id: value.id,
    status: value.status,
    startsAt: value.starts_at,
    guests: value.guests,
    service: value.service,
    address: value.address,
    note: value.note,
    totalEur: value.total_eur,
    netEur: value.net_eur,
    dishName: value.dish_name,
    dishNameZh: readOptionalText(value.dish_name_zh),
    otherName: value.other_name,
    hasReview: value.has_review,
  };
}

function readTotal(value: unknown) {
  return isRecord(value) && isInt(value.total_count) ? value.total_count : 0;
}

function isStatus(value: unknown): value is BookingStatus {
  return statuses.some((status) => status === value);
}

function isService(value: unknown): value is BookingService {
  return bookingServices.some((service) => service.value === value);
}

function isInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
