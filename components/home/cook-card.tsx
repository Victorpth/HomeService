"use client";

import Image from "next/image";
import Link from "next/link";

import { useCurrency } from "@/components/currency-provider";
import { useI18n } from "@/components/i18n/locale-provider";
import { Stars } from "@/components/rating";
import { primaryButtonClassName, raisedCardClassName } from "@/components/styles";
import { formatDateKey } from "@/lib/calendar";
import { fill } from "@/lib/i18n/config";
import { cityLabel, cuisineLabelFor } from "@/lib/i18n/copy";
import { localizeCook } from "@/lib/i18n/samples-zh";
import { displayForFour } from "@/lib/pricing";
import { lowestPrice, type SampleCook } from "@/lib/sample-cooks";

export function CookCard({
  cook,
  priority = false,
  freeOn = null,
}: {
  cook: SampleCook;
  priority?: boolean;
  freeOn?: string | null;
}) {
  const { locale, copy } = useI18n();
  const { currency, rate } = useCurrency();
  const shown = localizeCook(cook, locale);
  const cover = shown.dishes[0];

  return (
    <article className={`flex h-full flex-col overflow-hidden transition duration-200 motion-safe:hover:-translate-y-1 hover:shadow-[0_28px_50px_-24px_rgba(30,42,58,0.55)] ${raisedCardClassName}`}>
      <Link href={cook.profileHref ?? `/available/${cook.id}`} className="flex h-full flex-col">
        <div className="relative aspect-[4/3]">
          {cover ? (
            <Image
              src={cover.photo}
              alt={fill(copy.dishAlt, { dish: cover.name, cook: cook.name })}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 340px, 100vw"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              {cook.demo ? (
                <span className="w-fit rounded-full bg-copper/15 px-2 py-0.5 text-xs font-medium text-copper">
                  {copy.demoCook}
                </span>
              ) : null}
              <h3 className="text-lg font-semibold text-navy">{cook.name}</h3>
            </div>
            <Stars value={cook.rating} />
          </div>
          <p className="text-sm text-muted">
            {cuisineLabelFor(copy, cook.cuisine)} · {fill(copy.comesTo, { city: cityLabel(copy, cook.zone) })}
          </p>
          <p className="text-sm text-ink">
            {fill(copy.ratingLine, { rating: cook.rating.toFixed(1), count: cook.completedOrders })}
          </p>
          <p className="text-sm text-ink">{shown.specialty}</p>
          {freeOn ? (
            <p className="text-sm font-medium text-navy">{fill(copy.freeOn, { date: formatDateKey(freeOn, locale) })}</p>
          ) : null}
          <ul className="flex flex-col gap-1">
            {shown.dishes.map((dish) => (
              <li key={dish.photo} className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-navy">{dish.name}</span>
                <span className="shrink-0 font-medium text-copper">{displayForFour(dish.priceEur, currency, rate, locale)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-auto text-sm font-medium text-copper">
            {fill(copy.fromPrice, { price: displayForFour(lowestPrice(cook), currency, rate, locale) })}
          </p>
          <span className={`${primaryButtonClassName} w-full`}>{copy.viewCook}</span>
        </div>
      </Link>
    </article>
  );
}
