"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type FormEvent, type RefObject } from "react";

import { MonthCalendar } from "@/components/home/month-calendar";
import {
  CookSearch,
  defaultCookFilters,
  type CookFilters,
} from "@/components/home/cook-search";
import { Stars } from "@/components/rating";
import {
  alertClassName,
  fieldClassName,
  primaryButtonClassName,
  raisedCardClassName,
  secondaryButtonClassName,
  textareaClassName,
} from "@/components/styles";
import { formatDateKey } from "@/lib/calendar";
import {
  cookHasDishInRange,
  isCookFreeOn,
  lowestPrice,
  reviewsForCook,
  sampleCooks,
  unavailableDateKeys,
  type SampleCook,
} from "@/lib/sample-cooks";

export type BookingViewer = "anonymous" | "host" | "member";

type RequestNote = {
  cookId: string;
  dish: string;
  date: string;
  guests: number;
  message: string;
};

type FieldErrors = {
  dish?: string;
  date?: string;
  guests?: string;
  message?: string;
};

const guestOptions = Array.from({ length: 12 }, (_, index) => index + 1);

export function CookShowcase({
  today,
  viewer,
  links,
}: {
  today: string;
  viewer: BookingViewer;
  links: { href: string; label: string }[];
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState<RequestNote | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [filters, setFilters] = useState<CookFilters>(defaultCookFilters);
  const panelRef = useRef<HTMLElement>(null);
  const pool = sampleCooks.filter((cook) => cookMatches(cook, { ...filters, date: null }, today));
  const unavailable = datesFullyBooked(
    pool.map((cook) => cook.id),
    today,
  );
  const activeFilters =
    filters.date && unavailable.includes(filters.date) ? { ...filters, date: null } : filters;
  const matches = activeFilters.date
    ? pool.filter((cook) => isCookFreeOn(cook.id, activeFilters.date ?? "", today))
    : pool;
  const [featured, ...others] = matches;
  const selected = matches.find((cook) => cook.id === selectedId) ?? null;

  function choose(cook: SampleCook) {
    setSelectedId(cook.id);
    setNote(null);
    setErrors({});
    requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function changeFilters(next: CookFilters) {
    const nextPool = sampleCooks.filter((cook) => cookMatches(cook, { ...next, date: null }, today));
    const blocked = datesFullyBooked(
      nextPool.map((cook) => cook.id),
      today,
    );
    setFilters(next.date && blocked.includes(next.date) ? { ...next, date: null } : next);
    setNote(null);
    setErrors({});
  }

  return (
    <>
      <section className="bg-navy text-paper">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex max-w-xl flex-col gap-8">
              <div className="flex flex-col gap-4">
                <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                  Homemade meals, served at your table
                </h1>
                <p className="text-lg text-paper/80">
                  A cook comes to your home. You stay with your guests.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {links.map((link, index) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={
                      index === 0
                        ? "inline-flex h-11 items-center justify-center rounded-full bg-paper px-5 text-sm font-medium text-navy"
                        : "inline-flex h-11 items-center justify-center rounded-full border border-paper/40 px-5 text-sm font-medium text-paper"
                    }
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-semibold tracking-tight">Cooks for your table</h2>
                <p className="text-sm leading-6 text-paper/75">
                  Example cooks, dishes, and reviews, so you can see how a booking looks.
                </p>
              </div>
            </div>
            {featured ? (
              <CookCard
                cook={featured}
                viewer={viewer}
                selected={featured.id === selectedId}
                priority
                onChoose={() => choose(featured)}
              />
            ) : (
              <div className={`${raisedCardClassName} flex flex-col gap-3 p-6`}>
                <h3 className="text-lg font-semibold text-navy">No cook matches</h3>
                <p className="text-sm leading-6 text-muted">
                  Widen the price, change the area, or pick another date.
                </p>
              </div>
            )}
          </div>
          <CookSearch
            today={today}
            filters={activeFilters}
            unavailable={unavailable}
            matchCount={matches.length}
            onChange={changeFilters}
            onClear={() => changeFilters(defaultCookFilters)}
          />
        </div>
      </section>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 pt-8">
        {others.length > 0 ? (
          <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
            {others.map((cook) => (
              <li key={cook.id} className="w-[82%] shrink-0 snap-start sm:w-auto">
                <CookCard
                  cook={cook}
                  viewer={viewer}
                  selected={cook.id === selectedId}
                  onChoose={() => choose(cook)}
                />
              </li>
            ))}
          </ul>
        ) : null}
        {selected ? (
          <BookingPanel
            key={selected.id}
            today={today}
            panelRef={panelRef}
            cook={selected}
            viewer={viewer}
            note={note?.cookId === selected.id ? note : null}
            errors={errors}
            onSubmit={(next) => {
              setNote(next);
              setErrors({});
            }}
            onInvalid={setErrors}
            onReset={() => {
              setNote(null);
              setErrors({});
            }}
          />
        ) : null}
      </div>
    </>
  );
}

function CookCard({
  cook,
  viewer,
  selected,
  priority = false,
  onChoose,
}: {
  cook: SampleCook;
  viewer: BookingViewer;
  selected: boolean;
  priority?: boolean;
  onChoose: () => void;
}) {
  return (
    <article
      className={`flex h-full flex-col overflow-hidden ${raisedCardClassName} ${selected ? "ring-2 ring-copper" : ""}`}
    >
      <div className="relative aspect-[4/3]">
        <Image
          src={cook.photo}
          alt={`${cook.dishes[0]?.name ?? cook.specialty}, prepared by ${cook.name}`}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 340px, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold text-navy">{cook.name}</h3>
          <Stars value={cook.rating} />
        </div>
        <p className="text-sm text-muted">
          {cook.cuisine} · {cook.zone}
        </p>
        <p className="text-sm text-ink">
          {cook.rating.toFixed(1)} average · {cook.completedOrders} meals cooked
        </p>
        <p className="text-sm text-ink">{cook.specialty}</p>
        <ul className="flex flex-col gap-1">
          {cook.dishes.map((dish) => (
            <li key={dish.name} className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-navy">{dish.name}</span>
              <span className="shrink-0 font-medium text-copper">{dish.priceEur} EUR</span>
            </li>
          ))}
        </ul>
        <p className="mt-auto text-sm font-medium text-copper">From {lowestPrice(cook)} EUR</p>
        <BookControl viewer={viewer} onChoose={onChoose} />
      </div>
    </article>
  );
}

function BookControl({ viewer, onChoose }: { viewer: BookingViewer; onChoose: () => void }) {
  if (viewer === "anonymous") {
    return (
      <Link href="/login" className={`${primaryButtonClassName} w-full`}>
        Book
      </Link>
    );
  }

  return (
    <button type="button" onClick={onChoose} className={`${primaryButtonClassName} w-full`}>
      Book
    </button>
  );
}

function BookingPanel({
  today,
  panelRef,
  cook,
  viewer,
  note,
  errors,
  onSubmit,
  onInvalid,
  onReset,
}: {
  today: string;
  panelRef: RefObject<HTMLElement | null>;
  cook: SampleCook;
  viewer: BookingViewer;
  note: RequestNote | null;
  errors: FieldErrors;
  onSubmit: (note: RequestNote) => void;
  onInvalid: (errors: FieldErrors) => void;
  onReset: () => void;
}) {
  const reviews = reviewsForCook(cook.id);
  const unavailable = unavailableDateKeys(cook.id, today);
  const [date, setDate] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const dish = String(formData.get("dish") ?? "");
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

    if (nextErrors.dish || nextErrors.date || nextErrors.guests || nextErrors.message) {
      onInvalid(nextErrors);
      return;
    }

    if (!date) {
      return;
    }

    onSubmit({ cookId: cook.id, dish, date, guests, message });
  }

  return (
    <section
      ref={panelRef}
      id="booking"
      aria-label={`Book ${cook.name}`}
      className={`${raisedCardClassName} scroll-mt-6 p-5 sm:p-6`}
    >
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl lg:aspect-square">
          <Image
            src={cook.photo}
            alt=""
            fill
            sizes="220px"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h3 className="text-2xl font-semibold tracking-tight text-navy">{cook.name}</h3>
              <p className="text-sm text-muted">
                {cook.specialty} · From {lowestPrice(cook)} EUR
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted">Average</dt>
                <dd className="text-lg font-semibold text-navy">{cook.rating.toFixed(1)}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted">Meals cooked</dt>
                <dd className="text-lg font-semibold text-navy">{cook.completedOrders}</dd>
              </div>
            </dl>
          </div>
          <ul className="grid gap-3">
            {reviews.map((review) => (
              <li key={review.id} className="flex flex-col gap-1">
                <Stars value={review.rating} />
                <p className="text-sm leading-6 text-ink">{review.comment}</p>
                <p className="text-xs text-muted">{review.author}</p>
              </li>
            ))}
          </ul>
          {viewer === "member" ? (
            <p className="text-sm text-ink">Only a host can request a cook.</p>
          ) : note ? (
            <div className="flex flex-col gap-3" role="status">
              <h4 className="text-lg font-semibold text-navy">Request noted</h4>
              <p className="text-sm text-ink">
                {cook.name} · {note.dish} · {formatDateKey(note.date)} · {note.guests}{" "}
                {note.guests === 1 ? "guest" : "guests"}
              </p>
              {note.message ? <p className="text-sm text-muted">{note.message}</p> : null}
              <p className="text-sm text-muted">
                This sample request is not saved, and nothing is charged.
              </p>
              <button type="button" onClick={onReset} className={secondaryButtonClassName}>
                Change request
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-4">
              <div className="flex w-full max-w-md flex-col gap-2">
                <p className="text-sm text-ink">Date{date ? ` · ${formatDateKey(date)}` : ""}</p>
                <MonthCalendar
                  today={today}
                  value={date}
                  unavailable={unavailable}
                  onChange={setDate}
                  legend="Red dates are already booked."
                />
              </div>
              <label className="flex max-w-sm flex-col gap-2 text-sm text-ink" htmlFor="booking-dish">
                Dish
                <select
                  id="booking-dish"
                  name="dish"
                  defaultValue={cook.dishes[0]?.name}
                  className={fieldClassName}
                >
                  {cook.dishes.map((dish) => (
                    <option key={dish.name} value={dish.name}>
                      {dish.name} · {dish.priceEur} EUR
                    </option>
                  ))}
                </select>
              </label>
              {errors.dish ? (
                <p className={alertClassName} role="alert">
                  {errors.dish}
                </p>
              ) : null}
              <label className="flex max-w-xs flex-col gap-2 text-sm text-ink" htmlFor="booking-guests">
                Guests
                <select
                  id="booking-guests"
                  name="guests"
                  defaultValue="4"
                  className={fieldClassName}
                >
                  {guestOptions.map((count) => (
                    <option key={count} value={count}>
                      {count}
                    </option>
                  ))}
                </select>
              </label>
              {errors.date ? (
                <p className={alertClassName} role="alert">
                  {errors.date}
                </p>
              ) : null}
              {errors.guests ? (
                <p className={alertClassName} role="alert">
                  {errors.guests}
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
      </div>
    </section>
  );
}

function cookMatches(cook: SampleCook, filters: CookFilters, today: string) {
  const cuisine = filters.cuisine.trim().toLowerCase();
  if (cuisine !== "any" && !cook.cuisine.toLowerCase().includes(cuisine)) {
    return false;
  }

  if (filters.zone !== "any" && cook.zone !== filters.zone) {
    return false;
  }

  if (!cookHasDishInRange(cook, filters.minPrice, filters.maxPrice)) {
    return false;
  }

  if (filters.date && !isCookFreeOn(cook.id, filters.date, today)) {
    return false;
  }

  return true;
}

function datesFullyBooked(cookIds: string[], today: string) {
  const [first, ...rest] = cookIds.map((cookId) => new Set(unavailableDateKeys(cookId, today)));

  if (!first) {
    return [];
  }

  return [...first].filter((date) => date >= today && rest.every((dates) => dates.has(date)));
}
