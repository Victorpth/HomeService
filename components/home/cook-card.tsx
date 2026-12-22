import Image from "next/image";
import Link from "next/link";

import { Stars } from "@/components/rating";
import { primaryButtonClassName, raisedCardClassName } from "@/components/styles";
import { formatDateKey } from "@/lib/calendar";
import { forFourLabel } from "@/lib/pricing";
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
  const cover = cook.dishes[0];

  return (
    <article className={`flex h-full flex-col overflow-hidden transition duration-200 motion-safe:hover:-translate-y-1 hover:shadow-[0_28px_50px_-24px_rgba(30,42,58,0.55)] ${raisedCardClassName}`}>
      <Link href={cook.profileHref ?? `/available/${cook.id}`} className="flex h-full flex-col">
        <div className="relative aspect-[4/3]">
          {cover ? (
            <Image
              src={cover.photo}
              alt={`${cover.name}, prepared by ${cook.name}`}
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
              {cook.profileHref ? (
                <span className="w-fit rounded-full bg-copper/15 px-2 py-0.5 text-xs font-medium text-copper">
                  Demo cook
                </span>
              ) : null}
              <h3 className="text-lg font-semibold text-navy">{cook.name}</h3>
            </div>
            <Stars value={cook.rating} />
          </div>
          <p className="text-sm text-muted">
            {cook.cuisine} · Comes to homes in {cook.zone}
          </p>
          <p className="text-sm text-ink">
            {cook.rating.toFixed(1)} average · {cook.completedOrders} meals cooked
          </p>
          <p className="text-sm text-ink">{cook.specialty}</p>
          {freeOn ? <p className="text-sm font-medium text-navy">Free on {formatDateKey(freeOn)}</p> : null}
          <ul className="flex flex-col gap-1">
            {cook.dishes.map((dish) => (
              <li key={dish.name} className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-navy">{dish.name}</span>
                <span className="shrink-0 font-medium text-copper">{forFourLabel(dish.priceEur)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-auto text-sm font-medium text-copper">From {forFourLabel(lowestPrice(cook))}</p>
          <span className={`${primaryButtonClassName} w-full`}>View cook</span>
        </div>
      </Link>
    </article>
  );
}
