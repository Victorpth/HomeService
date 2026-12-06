import { formatWeekLabel } from "@/lib/bookings";

export function EarningsChart({ weeks }: { weeks: { start: string; net: number }[] }) {
  const peak = Math.max(1, ...weeks.map((week) => week.net));
  const width = Math.max(weeks.length, 1) * 48;

  return (
    <figure className="flex flex-col gap-4">
      <figcaption className="text-sm font-medium text-navy">Earnings by week</figcaption>
      <svg
        viewBox={`0 0 ${width} 128`}
        role="img"
        aria-label="Weekly earnings in euros for the last eight weeks"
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
                  {formatWeekLabel(week.start)}: {week.net} EUR
                </title>
              </rect>
              <text
                x={index * 48 + 24}
                y="116"
                textAnchor="middle"
                fill="var(--muted)"
                fontSize="9"
              >
                {formatWeekLabel(week.start)}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-sm text-muted">
        Each bar is what you keep that week, after the 15% commission. The dark bar is this week.
      </p>
    </figure>
  );
}
