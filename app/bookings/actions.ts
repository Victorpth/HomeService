"use server";

import { refresh } from "next/cache";

import { verifyBookingAddress } from "@/lib/address-api";
import { getLiveAccount } from "@/lib/auth";
import { parisDateTimeToIso } from "@/lib/bookings";
import { isUuid } from "@/lib/cook-profile";
import { serverCopy } from "@/lib/i18n/server-copy";
import { createClient } from "@/lib/supabase/server";

export type BookingState = {
  message?: string;
  ok?: boolean;
};

export async function createBooking(
  _state: BookingState | null,
  formData: FormData,
): Promise<BookingState> {
  const copy = await serverCopy();
  const account = await getLiveAccount();

  if (account.status !== "ok" || account.profile.role !== "host") {
    return { message: copy.onlyHost };
  }

  const cookId = formData.get("cookId");
  const dishId = formData.get("dishId");
  const date = formData.get("date");
  const time = formData.get("time");
  const service = formData.get("service");
  const requestId = formData.get("clientRequestId");
  const guests = Number(formData.get("guests"));
  const address = String(formData.get("address") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();

  if (
    typeof cookId !== "string" ||
    !isUuid(cookId) ||
    typeof dishId !== "string" ||
    !isUuid(dishId) ||
    typeof date !== "string" ||
    typeof time !== "string" ||
    typeof requestId !== "string" ||
    !isUuid(requestId) ||
    (service !== "cooking_only" && service !== "cooking_and_groceries") ||
    !Number.isInteger(guests) ||
    guests < 1 ||
    guests > 20 ||
    address.length < 5 ||
    address.length > 200 ||
    note.length > 500
  ) {
    return { message: copy.errors.bookingCheck };
  }

  const startsAt = parisDateTimeToIso(date, time);
  if (!startsAt) {
    return { message: copy.errors.bookingWindow };
  }

  if (cookId === account.profile.id) {
    return { message: copy.errors.bookSelf };
  }

  const supabase = await createClient();
  const { data: cook } = await supabase.from("cooks").select("zone").eq("id", cookId).maybeSingle();
  if (!cook || typeof cook.zone !== "string") {
    return { message: copy.errors.cookUnavailable };
  }

  const checked = await verifyBookingAddress(address, cook.zone);
  if (checked.status === "unavailable") {
    return { message: copy.errors.addressCheckFailed };
  }
  if (checked.status === "wrong-city") {
    return { message: copy.errors.addressCity };
  }
  if (checked.status !== "ok") {
    return { message: copy.errors.addressUnknown };
  }

  const { error } = await supabase.from("bookings").insert({
    host_id: account.profile.id,
    cook_id: cookId,
    dish_id: dishId,
    starts_at: startsAt,
    guests,
    service,
    address: checked.label,
    note,
    client_request_id: requestId,
  });

  if (error) {
    if (error.code === "23505") {
      return { ok: true, message: copy.errors.alreadySent };
    }

    return { message: friendlyMessage(error.message, copy) };
  }

  refresh();
  return { ok: true, message: copy.errors.requestSent };
}

export async function respondToBooking(
  _state: BookingState | null,
  formData: FormData,
): Promise<BookingState> {
  const decision = formData.get("decision");
  if (decision !== "accepted" && decision !== "declined") {
    return { message: (await serverCopy()).errors.saveFailed };
  }

  return changeStatus(formData, "cook", decision, "requested");
}

export async function confirmPayment(
  _state: BookingState | null,
  formData: FormData,
): Promise<BookingState> {
  return changeStatus(formData, "host", "paid", "accepted");
}

export async function markMealDone(
  _state: BookingState | null,
  formData: FormData,
): Promise<BookingState> {
  const copy = await serverCopy();
  const account = await requireSide("cook");
  if ("message" in account) {
    return account;
  }

  const bookingId = readBookingId(formData);
  if (!bookingId) {
    return { message: copy.errors.bookingGone };
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("bookings")
    .select("status")
    .eq("id", bookingId)
    .eq("cook_id", account.profile.id)
    .maybeSingle();

  if (data?.status === "paid") {
    const step = await supabase
      .from("bookings")
      .update({ status: "fulfilled" })
      .eq("id", bookingId)
      .eq("cook_id", account.profile.id)
      .eq("status", "paid")
      .select("id");

    if (step.error || !step.data?.length) {
      return { message: friendlyMessage(step.error?.message ?? "", copy) };
    }
  }

  const done = await supabase
    .from("bookings")
    .update({ status: "finished" })
    .eq("id", bookingId)
    .eq("cook_id", account.profile.id)
    .eq("status", "fulfilled")
    .select("id");

  if (done.error || !done.data?.length) {
    return { message: copy.errors.mealGone };
  }

  refresh();
  return { ok: true };
}

export async function leaveReview(
  _state: BookingState | null,
  formData: FormData,
): Promise<BookingState> {
  const copy = await serverCopy();
  const account = await requireSide("host");
  if ("message" in account) {
    return account;
  }

  const bookingId = readBookingId(formData);
  const raw = Number(formData.get("rating"));
  const rating = Math.round(raw * 10) / 10;
  const comment = String(formData.get("comment") ?? "").trim();

  if (!bookingId || !Number.isFinite(rating) || rating < 1 || rating > 5 || comment.length < 2 || comment.length > 800) {
    return { message: copy.errors.reviewFields };
  }

  const supabase = await createClient();
  const { data: booking } = await supabase
    .from("bookings")
    .select("cook_id, status")
    .eq("id", bookingId)
    .eq("host_id", account.profile.id)
    .maybeSingle();

  if (!booking || booking.status !== "finished" || typeof booking.cook_id !== "string") {
    return { message: copy.errors.reviewFinished };
  }

  const { error } = await supabase.from("reviews").insert({
    booking_id: bookingId,
    host_id: account.profile.id,
    cook_id: booking.cook_id,
    rating,
    comment,
  });

  if (error) {
    if (error.code === "23505") {
      return { ok: true, message: copy.errors.alreadyReviewed };
    }

    return { message: friendlyMessage(error.message, copy) };
  }

  refresh();
  return { ok: true, message: copy.errors.reviewSaved };
}

async function changeStatus(
  formData: FormData,
  side: "host" | "cook",
  status: "accepted" | "declined" | "paid",
  from: "requested" | "accepted",
) {
  const copy = await serverCopy();
  const account = await requireSide(side);
  if ("message" in account) {
    return account;
  }

  const bookingId = readBookingId(formData);
  if (!bookingId) {
    return { message: copy.errors.bookingGone };
  }

  const supabase = await createClient();
  const column = side === "host" ? "host_id" : "cook_id";
  const { data, error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", bookingId)
    .eq(column, account.profile.id)
    .eq("status", from)
    .select("id");

  if (error || !data?.length) {
    return { message: friendlyMessage(error?.message ?? "", copy) };
  }

  refresh();
  return { ok: true };
}

async function requireSide(side: "host" | "cook") {
  const account = await getLiveAccount();

  if (account.status !== "ok" || account.profile.role !== side) {
    return { message: (await serverCopy()).missingProfile };
  }

  return account;
}

function readBookingId(formData: FormData) {
  const bookingId = formData.get("bookingId");
  return typeof bookingId === "string" && isUuid(bookingId) ? bookingId : null;
}

function friendlyMessage(message: string, copy: Awaited<ReturnType<typeof serverCopy>>) {
  if (message.includes("future date")) {
    return copy.errors.futureDate;
  }

  if (message.includes("dish")) {
    return copy.errors.dishFromCook;
  }

  if (message.includes("not available")) {
    return copy.errors.cookUnavailable;
  }

  if (message.includes("yourself")) {
    return copy.errors.bookSelf;
  }

  if (message.includes("review")) {
    return copy.errors.reviewFinished;
  }

  if (message.includes("slot") || message.includes("already")) {
    return copy.errors.alreadyBooked;
  }

  return copy.errors.saveFailed;
}
