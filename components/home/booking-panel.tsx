"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { CurrencySwitch } from "@/components/currency-switch";
import { useCurrency } from "@/components/currency-provider";
import { useI18n } from "@/components/i18n/locale-provider";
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
import { fill } from "@/lib/i18n/config";
import { displayAmount, displayForFour, priceForGuests } from "@/lib/pricing";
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
  const { locale, copy } = useI18n();
  const { currency, rate } = useCurrency();
  const unavailable = unavailableDateKeys(cook, today);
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
      nextErrors.dish = copy.chooseDish;
    }

    if (!date || !isCookFreeOn(cook, date, today)) {
      nextErrors.date = copy.chooseDate;
    }

    if (!guestOptions.includes(guests)) {
      nextErrors.guests = copy.chooseGuests;
    }

    if (message.length > 400) {
      nextErrors.message = copy.noteTooLong;
    }

    if (nextErrors.dish || nextErrors.date || nextErrors.guests || nextErrors.message || !date) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setNote({ dish, date, guests, message });
  }

  return (
    <section aria-label={fill(copy.bookCook, { cook: cook.name })} className={`${raisedCardClassName} p-5 sm:p-6`}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-semibold tracking-tight text-navy">
            {fill(copy.requestCook, { cook: cook.name })}
          </h2>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted">
              {cook.specialty} · {fill(copy.fromPrice, { price: displayForFour(lowestPrice(cook), currency, rate, locale) })}
            </p>
            <CurrencySwitch tone="price" />
          </div>
        </div>
        {viewer === "anonymous" ? (
          <Link href="/login" className={`${primaryButtonClassName} w-fit`}>
            {copy.loginToRequest}
          </Link>
        ) : viewer === "member" ? (
          <p className="text-sm text-ink">{copy.onlyHost}</p>
        ) : note ? (
          <div className="flex flex-col gap-3" role="status">
            <h3 className="text-lg font-semibold text-navy">{copy.requestNoted}</h3>
            <p className="text-sm text-ink">
              {cook.name} · {note.dish} · {formatDateKey(note.date, locale)} · {note.guests}{" "}
              {note.guests === 1 ? copy.guestOne : copy.guestMany}
            </p>
            {note.message ? <p className="text-sm text-muted">{note.message}</p> : null}
            <p className="text-sm text-muted">{copy.sampleNotSaved}</p>
            <button
              type="button"
              onClick={() => setNote(null)}
              className={secondaryButtonClassName}
            >
              {copy.changeRequest}
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="booking-dish">
              {copy.dish}
              <select
                id="booking-dish"
                name="dish"
                value={dish}
                onChange={(event) => onDish(event.target.value)}
                className={fieldClassName}
              >
                {cook.dishes.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name} · {displayAmount(item.priceEur, currency, rate, locale)}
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
              <p className="text-sm text-ink">
                {copy.date}
                {date ? ` · ${formatDateKey(date, locale)}` : ""}
              </p>
              <MonthCalendar
                today={today}
                value={date}
                unavailable={unavailable}
                onChange={setDate}
                legend={copy.redDatesBooked}
              />
            </div>
            {errors.date ? (
              <p className={alertClassName} role="alert">
                {errors.date}
              </p>
            ) : null}
            <label className="flex max-w-xs flex-col gap-2 text-sm text-ink" htmlFor="booking-guests">
              {copy.guests}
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
                {fill(copy.quoteLine, {
                  price: displayAmount(quoted, currency, rate, locale),
                  count: guests,
                  guests: guests === 1 ? copy.guestOne : copy.guestMany,
                })}
              </p>
            ) : null}
            <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="booking-message">
              {copy.noteForCook}
              <textarea
                id="booking-message"
                name="message"
                maxLength={400}
                className={textareaClassName}
                placeholder={copy.notePlaceholder}
              />
            </label>
            {errors.message ? (
              <p className={alertClassName} role="alert">
                {errors.message}
              </p>
            ) : null}
            <button type="submit" className={`${primaryButtonClassName} w-fit`}>
              {copy.requestBooking}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
