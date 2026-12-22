"use client";

import { CityPresence } from "@/components/kpis/city-presence";
import { KpiCard } from "@/components/kpis/kpi-card";
import { MetricChart } from "@/components/kpis/metric-chart";
import { useI18n } from "@/components/i18n/locale-provider";
import { fill } from "@/lib/i18n/config";
import type { PlatformKpis as PlatformKpiData } from "@/lib/kpis";

export function PlatformKpis({ data }: { data: PlatformKpiData }) {
  const { locale, copy } = useI18n();

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-16">
      <div className="flex max-w-xl flex-col gap-2">
        <h2 className="text-3xl font-semibold tracking-tight text-navy">{copy.kpiTitle}</h2>
        <span className="h-0.5 w-10 bg-copper" aria-hidden="true" />
        <p className="text-sm text-muted">{copy.kpiHomeBody}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          featured
          label={copy.cooks}
          value={String(data.cooks)}
          hint={fill(copy.cooksListed, { count: data.cooks })}
          href="/available"
        />
        <KpiCard
          label={copy.cookGrowth}
          value={`${data.growthPct > 0 ? "+" : ""}${data.growthPct}%`}
          hint={copy.cookGrowthHint}
        />
        <KpiCard label={copy.mealsServed} value={String(data.meals)} hint={copy.mealsServedHint} />
        <KpiCard
          label={copy.avgRating}
          value={data.rating.toFixed(1)}
          hint={copy.avgRatingHint}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <MetricChart
          title={copy.cookGrowthChart}
          note={copy.cookGrowthNote}
          points={data.growth}
          formatValue={(value) => fill(copy.cityCooks, { count: value })}
          formatLabel={(key) => formatMonth(key, locale)}
        />
        <CityPresence cities={data.cities} title={copy.cityPresence} note={copy.cityPresenceNote} />
      </div>
    </section>
  );
}

function formatMonth(key: string, locale: string) {
  const [year, month] = key.split("-").map(Number);
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, (month ?? 1) - 1, 1)));
}
