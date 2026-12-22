"use client";

import { useState } from "react";

import { surfaceClassName } from "@/components/styles";

const fallbackColors = [
  { base: "#1e2a3a", hover: "#2c3d54" },
  { base: "#b07a3f", hover: "#c48d4d" },
  { base: "#c45c4a", hover: "#d67260" },
  { base: "#d4a054", hover: "#e0b46a" },
  { base: "#7a8f4e", hover: "#8ea35e" },
  { base: "#3f7f78", hover: "#4f948c" },
  { base: "#8e5a78", hover: "#a36d8c" },
  { base: "#4f6f9a", hover: "#6283b0" },
];

const cuisineColors: Record<string, { base: string; hover: string }> = {
  French: { base: "#1e2a3a", hover: "#2c3d54" },
  Italian: { base: "#b07a3f", hover: "#c48d4d" },
  Japanese: { base: "#c45c4a", hover: "#d67260" },
  Indian: { base: "#d4a054", hover: "#e0b46a" },
  Chinese: { base: "#7a8f4e", hover: "#8ea35e" },
  Mexican: { base: "#3f7f78", hover: "#4f948c" },
  Lebanese: { base: "#8e5a78", hover: "#a36d8c" },
  Thai: { base: "#4f6f9a", hover: "#6283b0" },
};

function slicePalette(key: string, index: number) {
  return cuisineColors[key] ?? fallbackColors[index % fallbackColors.length];
}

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
  const [hovered, setHovered] = useState<string | null>(null);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const selected = slices.find((slice) => slice.key === (hovered ?? active)) ?? slices[0];

  function focusSlice(key: string) {
    setActive(key);
    setHovered(key);
  }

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
        <PieSlices
          slices={slices}
          total={total}
          hovered={hovered}
          onFocus={focusSlice}
          onLeave={() => setHovered(null)}
        />
        <ul className="flex w-full flex-col gap-2">
          {slices.map((slice, index) => {
            const palette = slicePalette(slice.key, index);
            const isHovered = slice.key === hovered;
            const dimmed = Boolean(hovered) && !isHovered;

            return (
              <li key={slice.key}>
                <button
                  type="button"
                  onMouseEnter={() => focusSlice(slice.key)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => focusSlice(slice.key)}
                  onBlur={() => setHovered(null)}
                  onClick={() => focusSlice(slice.key)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-1 py-0.5 text-left text-sm transition duration-200 hover:bg-paper"
                >
                  <span className={`flex items-center gap-2 ${dimmed ? "text-muted" : "text-ink"}`}>
                    <span
                      className="h-2.5 w-2.5 rounded-full transition duration-200"
                      style={{
                        background: isHovered ? palette.hover : palette.base,
                        opacity: dimmed ? 0.4 : 1,
                        transform: isHovered ? "scale(1.25)" : "scale(1)",
                      }}
                    />
                    {slice.label}
                  </span>
                  <span className="font-medium text-navy">{slice.value}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="text-sm text-muted">{note}</p>
    </figure>
  );
}

function PieSlices({
  slices,
  total,
  hovered,
  onFocus,
  onLeave,
}: {
  slices: { key: string; label: string; value: number }[];
  total: number;
  hovered: string | null;
  onFocus: (key: string) => void;
  onLeave: () => void;
}) {
  if (total <= 0) {
    return <div className="h-40 w-40 shrink-0 rounded-full bg-paper" aria-hidden="true" />;
  }

  const paths = slices.reduce<
    { slice: (typeof slices)[number]; index: number; start: number; end: number }[]
  >((items, slice, index) => {
    const start = items.at(-1)?.end ?? 0;
    const end = start + (slice.value / total) * 360;
    items.push({ slice, index, start, end });
    return items;
  }, []);

  return (
    <svg
      viewBox="0 0 100 100"
      className="h-40 w-40 shrink-0"
      onMouseLeave={onLeave}
      role="img"
      aria-label={slices.map((slice) => `${slice.label} ${slice.value}`).join(", ")}
    >
      {paths.map(({ slice, index, start, end }) => {
        const palette = slicePalette(slice.key, index);
        const isHovered = slice.key === hovered;
        const dimmed = Boolean(hovered) && !isHovered;

        return (
          <path
            key={slice.key}
            d={slicePath(start, end)}
            fill={isHovered ? palette.hover : palette.base}
            opacity={dimmed ? 0.38 : 1}
            className="cursor-pointer transition duration-200"
            onMouseEnter={() => onFocus(slice.key)}
            onClick={() => onFocus(slice.key)}
          >
            <title>{`${slice.label} · ${slice.value}`}</title>
          </path>
        );
      })}
    </svg>
  );
}

function slicePath(startAngle: number, endAngle: number) {
  if (endAngle - startAngle >= 359.99) {
    return "M 50 4 A 46 46 0 1 1 49.99 4 Z";
  }

  const start = polar(startAngle);
  const end = polar(endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M 50 50 L ${start.x} ${start.y} A 46 46 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

function polar(angle: number) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return {
    x: 50 + 46 * Math.cos(radians),
    y: 50 + 46 * Math.sin(radians),
  };
}
