"use server";

import { refresh } from "next/cache";

import { getLiveAccount } from "@/lib/auth";
import { parisDateTimeToIso } from "@/lib/bookings";
import { isUuid } from "@/lib/cook-profile";
import { createClient } from "@/lib/supabase/server";

export type BookingState = {
  message?: string;
  ok?: boolean;
};

export async function createBooking(
  _state: BookingState | null,
  formData: FormData,
): Promise<BookingState> {
  const account = await getLiveAccount();

  if (account.status !== "ok" || account.profile.role !== "host") {
    return { message: "Only a host can request a cook." };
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
    return { message: "Check the date, dish, guests, and address." };
  }

  const startsAt = parisDateTimeToIso(date, time);
  if (!startsAt) {
    return { message: "Choose a date in the next four months." };
  }

  if (cookId === account.profile.id) {
    return { message: "You cannot book yourself." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("bookings").insert({
    host_id: account.profile.id,
    cook_id: cookId,
    dish_id: dishId,
    starts_at: startsAt,
    guests,
    service,
    address,
    note,
    client_request_id: requestId,
  });

  if (error) {
    if (error.code === "23505") {
      return { ok: true, message: "This request was already sent." };
    }

    return { message: friendlyMessage(error.message) };
  }

  refresh();
  return { ok: true, message: "Request sent. The cook can accept it from their page." };
}

export async function respondToBooking(
  _state: BookingState | null,
  formData: FormData,
): Promise<BookingState> {
  const decision = formData.get("decision");
  if (decision !== "accepted" && decision !== "declined") {
    return { message: "Could not update this booking. Try again." };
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
  const account = await requireSide("cook");
  if ("message" in account) {
    return account;
  }

  const bookingId = readBookingId(formData);
  if (!bookingId) {
    return { message: "This booking is no longer available." };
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
      return { message: friendlyMessage(step.error?.message ?? "") };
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
    return { message: "This booking is no longer waiting for the meal." };
  }

  refresh();
  return { ok: true };
}

export async function leaveReview(
  _state: BookingState | null,
  formData: FormData,
): Promise<BookingState> {
  const account = await requireSide("host");
  if ("message" in account) {
    return account;
  }

  const bookingId = readBookingId(formData);
  const raw = Number(formData.get("rating"));
  const rating = Math.round(raw * 10) / 10;
  const comment = String(formData.get("comment") ?? "").trim();

  if (!bookingId || !Number.isFinite(rating) || rating < 1 || rating > 5 || comment.length < 2 || comment.length > 800) {
    return { message: "Add a rating and a short comment." };
  }

  const supabase = await createClient();
  const { data: booking } = await supabase
    .from("bookings")
    .select("cook_id, status")
    .eq("id", bookingId)
    .eq("host_id", account.profile.id)
    .maybeSingle();

  if (!booking || booking.status !== "finished" || typeof booking.cook_id !== "string") {
    return { message: "You can review a finished booking only." };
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
      return { ok: true, message: "You already reviewed this meal." };
    }

    return { message: friendlyMessage(error.message) };
  }

  refresh();
  return { ok: true, message: "Review saved." };
}

async function changeStatus(
  formData: FormData,
  side: "host" | "cook",
  status: "accepted" | "declined" | "paid",
  from: "requested" | "accepted",
) {
  const account = await requireSide(side);
  if ("message" in account) {
    return account;
  }

  const bookingId = readBookingId(formData);
  if (!bookingId) {
    return { message: "This booking is no longer available." };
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
    return { message: friendlyMessage(error?.message ?? "") };
  }

  refresh();
  return { ok: true };
}

async function requireSide(side: "host" | "cook") {
  const account = await getLiveAccount();

  if (account.status !== "ok" || account.profile.role !== side) {
    return { message: "We could not find your profile." };
  }

  return account;
}

function readBookingId(formData: FormData) {
  const bookingId = formData.get("bookingId");
  return typeof bookingId === "string" && isUuid(bookingId) ? bookingId : null;
}

function friendlyMessage(message: string) {
  if (message.includes("future date")) {
    return "Choose a future date and time.";
  }

  if (message.includes("dish")) {
    return "Choose a dish from this cook.";
  }

  if (message.includes("not available")) {
    return "This cook is not available.";
  }

  if (message.includes("yourself")) {
    return "You cannot book yourself.";
  }

  if (message.includes("review")) {
    return "You can review a finished booking only.";
  }

  if (message.includes("slot") || message.includes("already")) {
    return "This cook is already booked at that time.";
  }

  return "Could not save this. Try again.";
}
