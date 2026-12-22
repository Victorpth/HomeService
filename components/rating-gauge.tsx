"use client";

import { useState } from "react";

import { useI18n } from "@/components/i18n/locale-provider";
import { Stars } from "@/components/rating";

export function RatingGauge({ id, name }: { id: string; name: string }) {
  const { copy } = useI18n();
  const [value, setValue] = useState(4.8);
  const fill = ((value - 1) / 4) * 100;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm text-ink">{copy.rating}</span>
          <Stars value={value} />
        </div>
        <p className="text-4xl font-semibold tracking-tight text-navy">{value.toFixed(1)}</p>
      </div>
      <div className="relative h-8">
        <div className="absolute top-1/2 right-0 left-0 h-2 -translate-y-1/2 rounded-full bg-navy/10">
          <div className="h-full rounded-full bg-copper" style={{ width: `${fill}%` }} />
        </div>
        <input
          id={id}
          name={name}
          className="rating-slider"
          type="range"
          min={1}
          max={5}
          step={0.1}
          value={value}
          aria-valuemin={1}
          aria-valuemax={5}
          aria-valuenow={value}
          aria-label={copy.ratingAria}
          onChange={(event) => setValue(Number(event.target.value))}
        />
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>1</span>
        <span>5</span>
      </div>
    </div>
  );
}
