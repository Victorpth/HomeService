"use client";

import { useState } from "react";

import { surfaceClassName } from "@/components/styles";
import type { ChartTick } from "@/components/kpis/metric-chart";

export function LineChart({
  title,
  note,
  points,
  formatValue,
  formatLabel,
  formatTick,
}: {
  title: string;
  note: string;
  points: { key: string; value: number }[];
  formatValue: (value: number) => string;
  formatLabel: (key: string) => string;
  formatTick?: (key: string, index: number) => ChartTick;
}) {
  const [active, setActive] = useState(Math.max(0, points.length - 1));
  const current = points[active] ?? points[points.length - 1];
  const peak = Math.max(1, ...points.map((point) => point.value));
  const ticks = formatTick
    ? points.map((point, index) => formatTick(point.key, index))
    : [];
  const showCaptions = ticks.some((tick) => Boolean(tick.caption));
  const width = 320;
  const height = 140;
  const path = points
    .map((point, index) => {
      const x = points.length === 1 ? width / 2 : (index / (points.length - 1)) * width;
      const y = height - (point.value / peak) * (height - 12) - 6;
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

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
      <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full" role="img" aria-label={title}>
        <path d={path} fill="none" stroke="#1e2a3a" strokeWidth="3" strokeLinejoin="round" />
        {points.map((point, index) => {
          const x = points.length === 1 ? width / 2 : (index / (points.length - 1)) * width;
          const y = height - (point.value / peak) * (height - 12) - 6;
          return (
            <circle
              key={point.key}
              cx={x}
              cy={y}
              r={index === active ? 5 : 3.5}
              fill={index === active ? "#b07a3f" : "#1e2a3a"}
              onMouseEnter={() => setActive(index)}
              onClick={() => setActive(index)}
            />
          );
        })}
      </svg>
      {ticks.length > 0 ? (
        <div className="flex gap-1">
          {ticks.map((tick, index) => (
            <div key={points[index]?.key ?? index} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <span className={`text-[11px] leading-none ${index === active ? "font-medium text-navy" : "text-muted"}`}>
                {tick.label}
              </span>
              {showCaptions ? (
                <span className="h-3 text-[10px] leading-none text-muted">{tick.caption ?? ""}</span>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
      <p className="text-sm text-muted">{note}</p>
    </figure>
  );
}
