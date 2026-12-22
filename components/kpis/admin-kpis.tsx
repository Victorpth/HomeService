"use client";

import { CityPresence } from "@/components/kpis/city-presence";
import { KpiCard } from "@/components/kpis/kpi-card";
import { MetricChart } from "@/components/kpis/metric-chart";
import { useI18n } from "@/components/i18n/locale-provider";
import { fill } from "@/lib/i18n/config";
import { adminPlatformKpis } from "@/lib/kpis";
import { euroLabel } from "@/lib/pricing";

export function AdminKpis({
  hosts,
  cooks,
  pending,
  commission,
  openReports,
}: {
  hosts: number;
  cooks: number;
  pending: number;
  commission: number;
  openReports: number;
}) {
  const { locale, copy } = useI18n();
  const demo = adminPlatformKpis;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-navy">{copy.adminKpiTitle}</h2>
        <p className="text-sm text-muted">{copy.adminKpiBody}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard featured label={copy.hosts} value={String(demo.hosts + Math.max(0, hosts - 1))} hint={copy.hostsHint} />
        <KpiCard label={copy.cooks} value={String(demo.cooks + Math.max(0, cooks - 1))} hint={copy.cooksHint} />
        <KpiCard label={copy.applicationsWaiting} value={String(pending)} hint={copy.pendingHint} />
        <KpiCard
          label={copy.commissionKept}
          value={euroLabel(Math.max(commission, demo.commission), locale)}
          hint={copy.commissionHint}
        />
        <KpiCard label={copy.gmv} value={euroLabel(demo.gmv, locale)} hint={copy.gmvHint} />
        <KpiCard label={copy.mealsServed} value={String(demo.meals)} hint={copy.mealsServedHint} />
        <KpiCard label={copy.repeatHosts} value={`${demo.repeatPct}%`} hint={copy.repeatHostsHint} />
        <KpiCard label={copy.openReports} value={String(openReports)} hint={copy.openReportsHint} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <MetricChart
          title={copy.mealsByMonth}
          note={copy.mealsByMonthNote}
          points={demo.growth}
          formatValue={(value) => fill(copy.mealMany, { count: value })}
          formatLabel={(key) => formatMonth(key, locale)}
        />
        <CityPresence cities={demo.cities} title={copy.cityPresence} note={copy.cityPresenceNote} />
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
