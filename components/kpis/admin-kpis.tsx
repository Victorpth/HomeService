"use client";

import { CityPresence } from "@/components/kpis/city-presence";
import { KpiCard } from "@/components/kpis/kpi-card";
import { useI18n } from "@/components/i18n/locale-provider";
import type { CityShare } from "@/lib/kpis";

export function AdminKpis({
  hosts,
  cooks,
  pending,
  openReports,
  repeatPct,
  cities,
}: {
  hosts: number;
  cooks: number;
  pending: number;
  openReports: number;
  repeatPct: number;
  cities: CityShare[];
}) {
  const { copy } = useI18n();

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-navy">{copy.adminKpiTitle}</h2>
        <p className="text-sm text-muted">{copy.adminKpiBody}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard featured label={copy.hosts} value={String(hosts)} hint={copy.hostsHint} />
        <KpiCard label={copy.cooks} value={String(cooks)} hint={copy.cooksHint} />
        <KpiCard label={copy.applicationsWaiting} value={String(pending)} hint={copy.pendingHint} />
        <KpiCard label={copy.openReports} value={String(openReports)} hint={copy.openReportsHint} />
        <KpiCard label={copy.repeatHosts} value={`${repeatPct}%`} hint={copy.repeatHostsHint} />
      </div>
      <CityPresence cities={cities} title={copy.cityPresence} note={copy.cityPresenceNote} />
    </section>
  );
}
