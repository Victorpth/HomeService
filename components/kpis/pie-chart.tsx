"use client";

import { useState } from "react";

import { surfaceClassName } from "@/components/styles";

const colors = ["#1e2a3a", "#b07a3f", "#6d7c8f", "#c4a574", "#8d9aab", "#d7c4a3", "#4d5d70", "#9a6230"];

export function PieChart({
  title,
  note,
  slices,
}: {
  title: string;
  note: string;
  slices: { key: string; label: string; value: number }[];
}) {
  const [active, setActive] = useState(slices[0]?.key ?? "");
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const selected = slices.find((slice) => slice.key === active) ?? slices[0];
  const gradient = pieGradient(slices, total);

  return (
    <figure className={`${surfaceClassName} flex flex-col gap-4 p-5 sm:p-6`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <figcaption className="text-sm font-medium text-navy">{title}</figcaption>
        {selected ? (
          <p className="text-sm text-muted">
            {selected.label} · <span className="font-medium text-navy">{selected.value}</span>
          </p>
        ) : null}
      </div>
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <div
          className="h-40 w-40 shrink-0 rounded-full"
          style={{ background: total > 0 ? gradient : "#f3f1ec" }}
          aria-hidden="true"
        />
        <ul className="flex w-full flex-col gap-2">
          {slices.map((slice, index) => (
            <li key={slice.key}>
              <button
                type="button"
                onMouseEnter={() => setActive(slice.key)}
                onFocus={() => setActive(slice.key)}
                onClick={() => setActive(slice.key)}
                className="flex w-full items-center justify-between gap-3 text-left text-sm"
              >
                <span className="flex items-center gap-2 text-ink">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: colors[index % colors.length] }}
                  />
                  {slice.label}
                </span>
                <span className="font-medium text-navy">{slice.value}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-sm text-muted">{note}</p>
    </figure>
  );
}

function pieGradient(slices: { value: number }[], total: number) {
  if (total <= 0) {
    return "#f3f1ec";
  }

  let cursor = 0;
  const stops = slices.map((slice, index) => {
    const start = cursor;
    cursor += (slice.value / total) * 100;
    return `${colors[index % colors.length]} ${start}% ${cursor}%`;
  });

  return `conic-gradient(${stops.join(", ")})`;
}
