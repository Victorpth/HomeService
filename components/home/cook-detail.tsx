"use client";

import Link from "next/link";
import { useState } from "react";

import { CurrencySwitch } from "@/components/currency-switch";
import { useCurrency } from "@/components/currency-provider";
import { FxNote } from "@/components/fx-note";
import { useI18n } from "@/components/i18n/locale-provider";
import { BookingPanel, type BookingViewer } from "@/components/home/booking-panel";
import { DishGallery } from "@/components/home/dish-gallery";
import { Stars } from "@/components/rating";
import { surfaceClassName, textLinkClassName } from "@/components/styles";
import { fill } from "@/lib/i18n/config";
import { cityLabel, cuisineLabelFor } from "@/lib/i18n/copy";
import { localizeCook, localizeReview } from "@/lib/i18n/samples-zh";
import { catalogReviewPageSize, type SampleCook, type SampleReview } from "@/lib/sample-cooks";
import { displayForFour } from "@/lib/pricing";

export function CookDetail({
  today,
  cook,
  viewer,
  reviews,
  page,
  reviewTotal,
}: {
  today: string;
  cook: SampleCook;
  viewer: BookingViewer;
  reviews: SampleReview[];
  page: number;
  reviewTotal: number;
}) {
  const { locale, copy } = useI18n();
  const { currency, rate } = useCurrency();
  const shown = localizeCook(cook, locale);
  const shownReviews = reviews.map((review) => localizeReview(review, locale));
  const [dish, setDish] = useState(shown.dishes[0]?.name ?? "");
  const index = Math.max(
    0,
    shown.dishes.findIndex((item) => item.name === dish),
  );
  const hasNext = page * catalogReviewPageSize < reviewTotal;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <Link href="/available" className={textLinkClassName}>
        {copy.availableCooks}
      </Link>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-semibold tracking-tight text-navy">{cook.name}</h1>
            <p className="text-sm text-muted">
              {cuisineLabelFor(copy, cook.cuisine)} · {fill(copy.comesTo, { city: cityLabel(copy, cook.zone) })}
            </p>
            <p className="text-sm text-ink">
              {fill(copy.ratingLine, { rating: cook.rating.toFixed(1), count: cook.completedOrders })}
            </p>
            <p className="text-base text-ink">{shown.specialty}</p>
            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-medium text-navy">{copy.about}</h2>
              <p className="text-base leading-7 text-ink">{shown.bio}</p>
            </div>
          </div>
          <DishGallery
            dishes={shown.dishes}
            cookName={cook.name}
            index={index}
            onIndex={(next) => setDish(shown.dishes[next]?.name ?? dish)}
          />
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-medium text-navy">{copy.dishes}</h2>
              <CurrencySwitch tone="price" />
            </div>
            <FxNote />
            <div className="flex flex-col gap-2">
              {shown.dishes.map((item) => (
                <button
                  key={item.photo}
                  type="button"
                  aria-pressed={item.name === dish}
                  onClick={() => setDish(item.name)}
                  className={`flex items-baseline justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm ${
                    item.name === dish ? "bg-navy text-paper" : "bg-white text-navy"
                  }`}
                >
                  <span>{item.name}</span>
                  <span className={item.name === dish ? "text-paper" : "font-medium text-copper"}>
                    {displayForFour(item.priceEur, currency, rate, locale)}
                  </span>
                </button>
              ))}
            </div>
          </div>
          {shownReviews.length > 0 ? (
            <ul className="grid gap-3">
              {shownReviews.map((review) => (
                <li key={review.id} className={`${surfaceClassName} flex flex-col gap-2 p-5`}>
                  <Stars value={review.rating} />
                  <p className="text-sm leading-6 text-ink">{review.comment}</p>
                  <p className="text-xs text-muted">{review.author}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">{copy.noReviews}</p>
          )}
          {page > 1 || hasNext ? (
            <div className="flex gap-4 text-sm">
              {page > 1 ? (
                <Link
                  href={page === 2 ? `/available/${cook.id}` : `/available/${cook.id}?page=${page - 1}`}
                  className={textLinkClassName}
                >
                  {copy.previous}
                </Link>
              ) : null}
              {hasNext ? (
                <Link href={`/available/${cook.id}?page=${page + 1}`} className={textLinkClassName}>
                  {copy.next}
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
        <BookingPanel today={today} cook={shown} viewer={viewer} dish={dish} onDish={setDish} />
      </div>
    </div>
  );
}
