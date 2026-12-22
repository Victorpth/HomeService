"use client";

import { MetricChart } from "@/components/kpis/metric-chart";
import { useI18n } from "@/components/i18n/locale-provider";
import { formatWeekLabelFor } from "@/lib/bookings";
import { euroLabel } from "@/lib/pricing";

export function EarningsChart({ weeks }: { weeks: { start: string; net: number }[] }) {
  const { locale, copy } = useI18n();

  return (
    <MetricChart
      title={copy.earningsByWeek}
      note={copy.earningsNote}
      points={weeks.map((week) => ({ key: week.start, value: week.net }))}
      formatValue={(value) => euroLabel(value, locale)}
      formatLabel={(key) => formatWeekLabelFor(key, locale)}
    />
  );
}
