"use client";

import { priceBounds } from "@/lib/sample-cooks";

export function PriceRange({
  minPrice,
  maxPrice,
  onChange,
}: {
  minPrice: number;
  maxPrice: number;
  onChange: (minPrice: number, maxPrice: number) => void;
}) {
  const span = priceBounds.max - priceBounds.min;
  const start = ((minPrice - priceBounds.min) / span) * 100;
  const end = ((maxPrice - priceBounds.min) / span) * 100;
  const fullRange = minPrice === priceBounds.min && maxPrice === priceBounds.max;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm text-ink">Price for 4 people</span>
        <span className="text-sm font-medium text-navy">
          {fullRange ? "Any price" : `${minPrice}–${maxPrice} EUR`}
        </span>
      </div>
      <div className="relative h-11">
        <div className="absolute top-1/2 right-0 left-0 h-1 -translate-y-1/2 rounded-full bg-navy/15" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-navy"
          style={{ left: `${start}%`, right: `${100 - end}%` }}
        />
        <input
          className="price-slider"
          style={{ zIndex: minPrice > priceBounds.min + span / 2 ? 5 : 3 }}
          type="range"
          min={priceBounds.min}
          max={priceBounds.max}
          step={1}
          value={minPrice}
          aria-label="Minimum price"
          aria-valuemin={priceBounds.min}
          aria-valuemax={maxPrice}
          aria-valuenow={minPrice}
          onChange={(event) => onChange(Math.min(Number(event.target.value), maxPrice), maxPrice)}
        />
        <input
          className="price-slider"
          style={{ zIndex: 4 }}
          type="range"
          min={priceBounds.min}
          max={priceBounds.max}
          step={1}
          value={maxPrice}
          aria-label="Maximum price"
          aria-valuemin={minPrice}
          aria-valuemax={priceBounds.max}
          aria-valuenow={maxPrice}
          onChange={(event) => onChange(minPrice, Math.max(Number(event.target.value), minPrice))}
        />
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>{priceBounds.min} EUR</span>
        <span>{priceBounds.max} EUR</span>
      </div>
    </div>
  );
}
