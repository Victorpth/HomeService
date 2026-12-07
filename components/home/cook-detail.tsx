"use client";

import Link from "next/link";
import { useState } from "react";

import { BookingPanel, type BookingViewer } from "@/components/home/booking-panel";
import { DishGallery } from "@/components/home/dish-gallery";
import { Stars } from "@/components/rating";
import { surfaceClassName, textLinkClassName } from "@/components/styles";
import { reviewsForCook, type SampleCook } from "@/lib/sample-cooks";
import { forFourLabel } from "@/lib/pricing";

export function CookDetail({
  today,
  cook,
  viewer,
}: {
  today: string;
  cook: SampleCook;
  viewer: BookingViewer;
}) {
  const reviews = reviewsForCook(cook.id);
  const [dish, setDish] = useState(cook.dishes[0]?.name ?? "");
  const index = Math.max(
    0,
    cook.dishes.findIndex((item) => item.name === dish),
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <Link href="/available" className={textLinkClassName}>
        Available cooks
      </Link>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-semibold tracking-tight text-navy">{cook.name}</h1>
            <p className="text-sm text-muted">
              {cook.cuisine} · Comes to homes in {cook.zone}
            </p>
            <p className="text-sm text-ink">
              {cook.rating.toFixed(1)} average · {cook.completedOrders} meals cooked
            </p>
            <p className="text-base text-ink">{cook.specialty}</p>
            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-medium text-navy">About</h2>
              <p className="text-base leading-7 text-ink">{cook.bio}</p>
            </div>
          </div>
          <DishGallery
            dishes={cook.dishes}
            cookName={cook.name}
            index={index}
            onIndex={(next) => setDish(cook.dishes[next]?.name ?? dish)}
          />
          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-navy">Dishes</h2>
            <div className="flex flex-col gap-2">
              {cook.dishes.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={item.name === dish}
                  onClick={() => setDish(item.name)}
                  className={`flex items-baseline justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm ${
                    item.name === dish ? "bg-navy text-paper" : "bg-white text-navy"
                  }`}
                >
                  <span>{item.name}</span>
                  <span className={item.name === dish ? "text-paper" : "font-medium text-copper"}>
                    {forFourLabel(item.priceEur)}
                  </span>
                </button>
              ))}
            </div>
          </div>
          {reviews.length > 0 ? (
            <ul className="grid gap-3">
              {reviews.map((review) => (
                <li key={review.id} className={`${surfaceClassName} flex flex-col gap-2 p-5`}>
                  <Stars value={review.rating} />
                  <p className="text-sm leading-6 text-ink">{review.comment}</p>
                  <p className="text-xs text-muted">{review.author}</p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <BookingPanel today={today} cook={cook} viewer={viewer} dish={dish} onDish={setDish} />
      </div>
    </div>
  );
}
