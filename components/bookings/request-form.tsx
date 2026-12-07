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
  const dish = dishes.find((item) => item.id === dishId);
  const groceries = service === "cooking_and_groceries" ? 15 : 0;
  const total = dish ? priceForGuests(dish.priceEur, guests) + groceries : 0;

  if (dishes.length === 0) {
    return (
      <section className={`${surfaceClassName} p-6`}>
        <h2 className="text-xl font-semibold text-navy">Request this cook</h2>
        <p className="mt-2 text-sm text-muted">This cook has not added a dish yet.</p>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-navy">Request this cook</h2>
        <p className="text-sm text-muted">
          The price shown is for 4 people, then it follows the size of the group. Groceries add 15
          EUR. A 15% commission stays in the total.
        </p>
      </div>
      <form action={formAction} className={`flex flex-col gap-4 ${surfaceClassName} p-6`}>
        <input type="hidden" name="cookId" value={cookId} />
        <input type="hidden" name="clientRequestId" value={requestId} />
        <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="dishId">
          Dish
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
                {item.name} · {forFourLabel(item.priceEur)}
              </option>
            ))}
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="date">
            Date
            <input id="date" name="date" type="date" required min={today} className={fieldClassName} />
          </label>
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="time">
            Time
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
            Guests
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
            Service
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
              {bookingServices.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="address">
          Address
          <input
            id="address"
            name="address"
            type="text"
            required
            minLength={5}
            maxLength={200}
            placeholder="12 rue des Martyrs, Paris"
            className={fieldClassName}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="note">
          Note
          <textarea id="note" name="note" maxLength={500} className={textareaClassName} />
        </label>
        <p className="text-sm font-medium text-navy">
          {total} EUR for {guests} {guests === 1 ? "guest" : "guests"}
        </p>
        {state?.message ? (
          <p className={state.ok ? "text-sm text-ink" : alertClassName} role="status">
            {state.message}
          </p>
        ) : null}
        <button type="submit" disabled={pending} className={`${primaryButtonClassName} w-fit`}>
          {pending ? "Sending…" : "Send request"}
        </button>
      </form>
    </section>
  );
}
