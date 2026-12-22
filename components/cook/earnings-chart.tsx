"use client";

import { useI18n } from "@/components/i18n/locale-provider";
import { formatWeekLabelFor } from "@/lib/bookings";
import { euroLabel } from "@/lib/pricing";

export function EarningsChart({ weeks }: { weeks: { start: string; net: number }[] }) {
  const { locale, copy } = useI18n();
  const peak = Math.max(1, ...weeks.map((week) => week.net));
  const width = Math.max(weeks.length, 1) * 48;

  return (
    <figure className="flex flex-col gap-4">
      <figcaption className="text-sm font-medium text-navy">{copy.earningsByWeek}</figcaption>
      <svg
        viewBox={`0 0 ${width} 128`}
        role="img"
        aria-label={copy.earningsAria}
        className="h-36 w-full"
      >
        <line x1="0" y1="96" x2={width} y2="96" stroke="currentColor" className="text-navy/15" />
        {weeks.map((week, index) => {
          const bar = week.net === 0 ? 4 : Math.max(8, Math.round((week.net / peak) * 80));
          const current = index === weeks.length - 1;

          return (
            <g key={week.start}>
              <rect
                x={index * 48 + 14}
                y={96 - bar}
                width="20"
                height={bar}
                rx="6"
                fill={current ? "var(--navy)" : "var(--copper)"}
                opacity={week.net === 0 ? 0.28 : 1}
              >
                <title>
                  {formatWeekLabelFor(week.start, locale)}: {euroLabel(week.net, locale)}
                </title>
              </rect>
              <text
                x={index * 48 + 24}
                y="116"
                textAnchor="middle"
                fill="var(--muted)"
                fontSize="9"
              >
                {formatWeekLabelFor(week.start, locale)}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-sm text-muted">
        {copy.earningsNote}
      </p>
    </figure>
  );
}
