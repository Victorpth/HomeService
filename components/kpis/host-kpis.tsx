"use client";

import { useEffect, useState } from "react";

import { KpiCard } from "@/components/kpis/kpi-card";
import { MetricChart } from "@/components/kpis/metric-chart";
import { useI18n } from "@/components/i18n/locale-provider";
import { dateKeyInParis, formatDateKey } from "@/lib/calendar";
import { formatWeekLabelFor } from "@/lib/bookings";
import { fill } from "@/lib/i18n/config";
import { readHostKpis, type HostKpis } from "@/lib/kpis";
import { euroLabel } from "@/lib/pricing";

export function HostKpiPanel({
  rows,
}: {
  rows: { status: string; total_eur: number; starts_at: string }[];
}) {
  const { locale, copy } = useI18n();
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    setToday(dateKeyInParis());
  }, []);

  if (!today) {
    return <p className="text-sm text-muted">{copy.loading}</p>;
  }

  const data: HostKpis = readHostKpis(rows, today);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-navy">{copy.hostKpiTitle}</h2>
        <p className="text-sm text-muted">{data.example ? copy.hostKpiExample : copy.hostKpiBody}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard featured label={copy.spentAll} value={euroLabel(data.spentAll, locale)} hint={copy.spentAllHint} />
        <KpiCard label={copy.spentMonth} value={euroLabel(data.spentMonth, locale)} hint={copy.thisMonth} />
        <KpiCard
          label={copy.mealsBooked}
          value={data.meals === 1 ? copy.mealOne : fill(copy.mealMany, { count: data.meals })}
          hint={copy.mealsBookedHint}
        />
        <KpiCard
          label={copy.nextMeal}
          value={data.nextMeal ? formatDateKey(data.nextMeal.slice(0, 10), locale) : copy.noNextMeal}
          hint={copy.nextMealHint}
        />
      </div>
      <MetricChart
        title={copy.spendByWeek}
        note={copy.spendByWeekNote}
        points={data.weeks}
        formatValue={(value) => euroLabel(value, locale)}
        formatLabel={(key) => (key.startsWith("w") ? key.replace("w", locale === "zh" ? "第" : "W") : formatWeekLabelFor(key, locale))}
      />
    </section>
  );
}
