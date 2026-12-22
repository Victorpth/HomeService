"use client";

import { useState } from "react";

import { surfaceClassName } from "@/components/styles";

export function MetricChart({
  title,
  note,
  points,
  formatValue,
  formatLabel,
}: {
  title: string;
  note: string;
  points: { key: string; value: number }[];
  formatValue: (value: number) => string;
  formatLabel: (key: string) => string;
}) {
  const [active, setActive] = useState(points.length - 1);
  const peak = Math.max(1, ...points.map((point) => point.value));
  const current = points[active] ?? points[points.length - 1];

  return (
    <figure className={`${surfaceClassName} flex flex-col gap-4 p-5 sm:p-6`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <figcaption className="text-sm font-medium text-navy">{title}</figcaption>
        {current ? (
          <p className="text-sm text-muted">
            {formatLabel(current.key)} · <span className="font-medium text-navy">{formatValue(current.value)}</span>
          </p>
        ) : null}
      </div>
      <div className="flex h-40 items-end gap-2" role="list">
        {points.map((point, index) => {
          const height = Math.max(8, Math.round((point.value / peak) * 100));
          const selected = index === active;

          return (
            <button
              key={point.key}
              type="button"
              role="listitem"
              aria-pressed={selected}
              aria-label={`${formatLabel(point.key)}: ${formatValue(point.value)}`}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onClick={() => setActive(index)}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
            >
              <span
                className={`w-full max-w-10 rounded-t-lg transition duration-200 ${
                  selected ? "bg-navy" : "bg-copper/80 hover:bg-copper"
                }`}
                style={{ height: `${height}%` }}
              />
              <span className={`text-[11px] ${selected ? "font-medium text-navy" : "text-muted"}`}>
                {formatLabel(point.key)}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-sm text-muted">{note}</p>
    </figure>
  );
}
