"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { MonthCalendar } from "@/components/home/month-calendar";
import {
  alertClassName,
  fieldClassName,
  primaryButtonClassName,
  raisedCardClassName,
  secondaryButtonClassName,
  textareaClassName,
} from "@/components/styles";
import { formatDateKey } from "@/lib/calendar";
import { priceForGuests } from "@/lib/pricing";
import { isCookFreeOn, lowestPrice, unavailableDateKeys, type SampleCook } from "@/lib/sample-cooks";

export type BookingViewer = "anonymous" | "host" | "member";

type FieldErrors = {
  dish?: string;
  date?: string;
  guests?: string;
  message?: string;
};

type RequestNote = {
  dish: string;
  date: string;
  guests: number;
  message: string;
};

const guestOptions = Array.from({ length: 12 }, (_, index) => index + 1);

export function BookingPanel({
  today,
  cook,
  viewer,
  dish,
  onDish,
}: {
  today: string;
  cook: SampleCook;
  viewer: BookingViewer;
  dish: string;
  onDish: (dish: string) => void;
}) {
  const unavailable = unavailableDateKeys(cook.id, today);
  const [date, setDate] = useState<string | null>(null);
  const [guests, setGuests] = useState(4);
  const [note, setNote] = useState<RequestNote | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const selected = cook.dishes.find((item) => item.name === dish);
  const quoted = selected ? priceForGuests(selected.priceEur, guests) : null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const guests = Number(formData.get("guests"));
    const message = String(formData.get("message") ?? "").trim();
    const nextErrors: FieldErrors = {};

    if (!cook.dishes.some((item) => item.name === dish)) {
      nextErrors.dish = "Choose a dish.";
    }

    if (!date || !isCookFreeOn(cook.id, date, today)) {
      nextErrors.date = "Choose a date that is not crossed out.";
    }

    if (!guestOptions.includes(guests)) {
      nextErrors.guests = "Choose the number of guests.";
    }

    if (message.length > 400) {
      nextErrors.message = "Keep the note under 400 characters.";
    }

    if (nextErrors.dish || nextErrors.date || nextErrors.guests || nextErrors.message || !date) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setNote({ dish, date, guests, message });
  }

  return (
    <section aria-label={`Book ${cook.name}`} className={`${raisedCardClassName} p-5 sm:p-6`}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-semibold tracking-tight text-navy">Request {cook.name}</h2>
          <p className="text-sm text-muted">
            {cook.specialty} · From {lowestPrice(cook)} EUR for 4
          </p>
        </div>
        {viewer === "anonymous" ? (
          <Link href="/login" className={`${primaryButtonClassName} w-fit`}>
            Log in to request this cook
          </Link>
        ) : viewer === "member" ? (
          <p className="text-sm text-ink">Only a host can request a cook.</p>
        ) : note ? (
          <div className="flex flex-col gap-3" role="status">
            <h3 className="text-lg font-semibold text-navy">Request noted</h3>
            <p className="text-sm text-ink">
              {cook.name} · {note.dish} · {formatDateKey(note.date)} · {note.guests}{" "}
              {note.guests === 1 ? "guest" : "guests"}
            </p>
            {note.message ? <p className="text-sm text-muted">{note.message}</p> : null}
            <p className="text-sm text-muted">This sample request is not saved, and nothing is charged.</p>
            <button
              type="button"
              onClick={() => setNote(null)}
              className={secondaryButtonClassName}
            >
              Change request
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="booking-dish">
              Dish
              <select
                id="booking-dish"
                name="dish"
                value={dish}
                onChange={(event) => onDish(event.target.value)}
                className={fieldClassName}
              >
                {cook.dishes.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name} · {item.priceEur} EUR
                  </option>
                ))}
              </select>
            </label>
            {errors.dish ? (
              <p className={alertClassName} role="alert">
                {errors.dish}
              </p>
            ) : null}
            <div className="flex w-full flex-col gap-2">
              <p className="text-sm text-ink">Date{date ? ` · ${formatDateKey(date)}` : ""}</p>
              <MonthCalendar
                today={today}
                value={date}
                unavailable={unavailable}
                onChange={setDate}
                legend="Red dates are already booked."
              />
            </div>
            {errors.date ? (
              <p className={alertClassName} role="alert">
                {errors.date}
              </p>
            ) : null}
            <label className="flex max-w-xs flex-col gap-2 text-sm text-ink" htmlFor="booking-guests">
              Guests
              <select
                id="booking-guests"
                name="guests"
                value={guests}
                onChange={(event) => setGuests(Number(event.target.value))}
                className={fieldClassName}
              >
                {guestOptions.map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>
            {errors.guests ? (
              <p className={alertClassName} role="alert">
                {errors.guests}
              </p>
            ) : null}
            {quoted ? (
              <p className="text-sm font-medium text-navy">
                {quoted} EUR for {guests} {guests === 1 ? "guest" : "guests"}. The menu price is for 4.
              </p>
            ) : null}
            <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="booking-message">
              Note for the cook
              <textarea
                id="booking-message"
                name="message"
                maxLength={400}
                className={textareaClassName}
                placeholder="Allergies, timing, or the kind of evening you want."
              />
            </label>
            {errors.message ? (
              <p className={alertClassName} role="alert">
                {errors.message}
              </p>
            ) : null}
            <button type="submit" className={`${primaryButtonClassName} w-fit`}>
              Request booking
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
