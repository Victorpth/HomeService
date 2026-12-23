"use client";

import { CurrencySwitch } from "@/components/currency-switch";
import { useCurrency } from "@/components/currency-provider";
import { FxNote } from "@/components/fx-note";
import { useI18n } from "@/components/i18n/locale-provider";
import { displayAmount, displayRange } from "@/lib/pricing";
import type { PriceBounds } from "@/lib/cook-filters";

export function PriceRange({
  minPrice,
  maxPrice,
  bounds,
  onChange,
}: {
  minPrice: number;
  maxPrice: number;
  bounds: PriceBounds;
  onChange: (minPrice: number, maxPrice: number) => void;
}) {
  const { locale, copy } = useI18n();
  const { currency, rate } = useCurrency();
  const span = Math.max(1, bounds.max - bounds.min);
  const start = ((minPrice - bounds.min) / span) * 100;
  const end = ((maxPrice - bounds.min) / span) * 100;
  const fullRange = minPrice === bounds.min && maxPrice === bounds.max;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-ink">{copy.priceForFour}</span>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-navy">
            {fullRange ? copy.anyPrice : displayRange(minPrice, maxPrice, currency, rate, locale)}
          </span>
          <CurrencySwitch tone="price" />
        </div>
      </div>
      <div className="relative h-11">
        <div className="absolute top-1/2 right-0 left-0 h-1 -translate-y-1/2 rounded-full bg-navy/15" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-navy"
          style={{ left: `${start}%`, right: `${100 - end}%` }}
        />
        <input
          className="price-slider"
          style={{ zIndex: minPrice > bounds.min + span / 2 ? 5 : 3 }}
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={1}
          value={minPrice}
          aria-label={copy.minPrice}
          aria-valuemin={bounds.min}
          aria-valuemax={maxPrice}
          aria-valuenow={minPrice}
          onChange={(event) => onChange(Math.min(Number(event.target.value), maxPrice), maxPrice)}
        />
        <input
          className="price-slider"
          style={{ zIndex: 4 }}
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={1}
          value={maxPrice}
          aria-label={copy.maxPrice}
          aria-valuemin={minPrice}
          aria-valuemax={bounds.max}
          aria-valuenow={maxPrice}
          onChange={(event) => onChange(minPrice, Math.max(Number(event.target.value), minPrice))}
        />
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>{displayAmount(bounds.min, currency, rate, locale)}</span>
        <span>{displayAmount(bounds.max, currency, rate, locale)}</span>
      </div>
      <FxNote />
    </div>
  );
}
