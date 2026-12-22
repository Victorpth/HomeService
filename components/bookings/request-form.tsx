"use client";

import { useActionState, useState } from "react";

import { createBooking, type BookingState } from "@/app/bookings/actions";
import {
  alertClassName,
  fieldClassName,
  primaryButtonClassName,
  surfaceClassName,
  textareaClassName,
} from "@/components/styles";
import { useI18n } from "@/components/i18n/locale-provider";
import { fill } from "@/lib/i18n/config";
import { forFourLabel, priceForGuests } from "@/lib/pricing";
import { bookingServices, mealTimes } from "@/lib/bookings";

export function RequestForm({
  cookId,
  today,
  dishes,
}: {
  cookId: string;
  today: string;
  dishes: { id: string; name: string; priceEur: number }[];
}) {
  const [state, formAction, pending] = useActionState<BookingState | null, FormData>(
    createBooking,
    null,
  );
  const [requestId] = useState(() => crypto.randomUUID());
  const [dishId, setDishId] = useState(dishes[0]?.id ?? "");
  const [guests, setGuests] = useState(4);
  const [service, setService] = useState<(typeof bookingServices)[number]["value"]>("cooking_only");
  const { locale, copy } = useI18n();
  const dish = dishes.find((item) => item.id === dishId);
  const groceries = service === "cooking_and_groceries" ? 15 : 0;
  const total = dish ? priceForGuests(dish.priceEur, guests) + groceries : 0;

  if (dishes.length === 0) {
    return (
      <section className={`${surfaceClassName} p-6`}>
        <h2 className="text-xl font-semibold text-navy">{copy.requestThisCook}</h2>
        <p className="mt-2 text-sm text-muted">{copy.noDishYet}</p>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-navy">{copy.requestThisCook}</h2>
        <p className="text-sm text-muted">{copy.requestPriceNote}</p>
      </div>
      <form action={formAction} className={`flex flex-col gap-4 ${surfaceClassName} p-6`}>
        <input type="hidden" name="cookId" value={cookId} />
        <input type="hidden" name="clientRequestId" value={requestId} />
        <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="dishId">
          {copy.dish}
          <select
            id="dishId"
            name="dishId"
            required
            value={dishId}
            onChange={(event) => setDishId(event.target.value)}
            className={fieldClassName}
          >
            {dishes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {forFourLabel(item.priceEur, locale)}
              </option>
            ))}
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="date">
            {copy.date}
            <input id="date" name="date" type="date" required min={today} className={fieldClassName} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="time">
            {copy.time}
            <select id="time" name="time" required defaultValue="19:00" className={fieldClassName}>
              {mealTimes.map((time) => (
                <option key={time.value} value={time.value}>
                  {time.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="guests">
            {copy.guests}
            <input
              id="guests"
              name="guests"
              type="number"
              required
              min={1}
              max={20}
              value={guests}
              onChange={(event) => setGuests(Number(event.target.value) || 1)}
              className={fieldClassName}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="service">
            {copy.service}
            <select
              id="service"
              name="service"
              required
              value={service}
              onChange={(event) =>
                setService(event.target.value === "cooking_and_groceries" ? "cooking_and_groceries" : "cooking_only")
              }
              className={fieldClassName}
            >
              <option value="cooking_only">{copy.cookingOnly}</option>
              <option value="cooking_and_groceries">{copy.cookingGroceries}</option>
            </select>
          </label>
        </div>
        <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="address">
          {copy.address}
          <input
            id="address"
            name="address"
            type="text"
            required
            minLength={5}
            maxLength={200}
            placeholder={copy.addressPlaceholder}
            className={fieldClassName}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="note">
          {copy.note}
          <textarea id="note" name="note" maxLength={500} className={textareaClassName} />
        </label>
        <p className="text-sm font-medium text-navy">
          {fill(copy.totalForGuests, {
            total,
            count: guests,
            guests: guests === 1 ? copy.guestOne : copy.guestMany,
          })}
        </p>
        {state?.message ? (
          <p className={state.ok ? "text-sm text-ink" : alertClassName} role="status">
            {state.message}
          </p>
        ) : null}
        <button type="submit" disabled={pending} className={`${primaryButtonClassName} w-fit`}>
          {pending ? copy.sending : copy.sendRequest}
        </button>
      </form>
    </section>
  );
}
