import "server-only";

import { readPage } from "@/lib/cook-profile";
import type { Role } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const notificationPageSize = 20;

export const notificationKinds = [
  "booking_requested",
  "booking_accepted",
  "booking_declined",
  "booking_cancelled",
  "payment_confirmed",
  "meal_finished",
  "reminder",
  "cook_approved",
  "cook_rejected",
  "admin_approved",
  "admin_rejected",
] as const;

export type NotificationKind = (typeof notificationKinds)[number];

export type NotificationRow = {
  id: string;
  kind: NotificationKind;
  readAt: string | null;
  createdAt: string;
};

export type NotificationPage = {
  total: number;
  unread: number;
  rows: NotificationRow[];
};

export async function readUnreadNotificationCount() {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .is("read_at", null);

  if (error || count === null) {
    return 0;
  }

  return count;
}

export async function readNotifications(page: number): Promise<NotificationPage | null> {
  const supabase = await createClient();
  const from = (page - 1) * notificationPageSize;
  const [{ data, error, count }, unread] = await Promise.all([
    supabase
      .from("notifications")
      .select("id, kind, read_at, created_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + notificationPageSize - 1),
    readUnreadNotificationCount(),
  ]);

  if (error || !data || count === null) {
    return null;
  }

  return {
    total: count,
    unread,
    rows: data.flatMap((row) => {
      const kind = notificationKinds.find((item) => item === row.kind);
      if (typeof row.id !== "string" || !kind || typeof row.created_at !== "string") {
        return [];
      }

      return [
        {
          id: row.id,
          kind,
          readAt: typeof row.read_at === "string" ? row.read_at : null,
          createdAt: row.created_at,
        },
      ];
    }),
  };
}

export function notificationText(
  copy: {
    noticeBookingRequestedHost: string;
    noticeBookingRequestedCook: string;
    noticeBookingAccepted: string;
    noticeBookingDeclined: string;
    noticeBookingCancelled: string;
    noticePaymentHost: string;
    noticePaymentCook: string;
    noticeMealFinished: string;
    noticeReminder: string;
    noticeCookApproved: string;
    noticeCookRejected: string;
    noticeAdminApproved: string;
    noticeAdminRejected: string;
  },
  kind: NotificationKind,
  role: Role,
) {
  if (kind === "booking_requested") {
    return role === "cook" ? copy.noticeBookingRequestedCook : copy.noticeBookingRequestedHost;
  }
  if (kind === "booking_accepted") return copy.noticeBookingAccepted;
  if (kind === "booking_declined") return copy.noticeBookingDeclined;
  if (kind === "booking_cancelled") return copy.noticeBookingCancelled;
  if (kind === "payment_confirmed") {
    return role === "cook" ? copy.noticePaymentCook : copy.noticePaymentHost;
  }
  if (kind === "meal_finished") return copy.noticeMealFinished;
  if (kind === "cook_approved") return copy.noticeCookApproved;
  if (kind === "cook_rejected") return copy.noticeCookRejected;
  if (kind === "admin_approved") return copy.noticeAdminApproved;
  if (kind === "admin_rejected") return copy.noticeAdminRejected;
  return copy.noticeReminder;
}

export function readNotificationPage(value: string | string[] | undefined) {
  return readPage(value);
}
