"use client";

import { CityPresence } from "@/components/kpis/city-presence";
import { KpiCard } from "@/components/kpis/kpi-card";
import { useI18n } from "@/components/i18n/locale-provider";
import { adminPlatformKpis } from "@/lib/kpis";

export function AdminKpis({
  hosts,
  cooks,
  pending,
  openReports,
}: {
  hosts: number;
  cooks: number;
  pending: number;
  openReports: number;
}) {
  const { copy } = useI18n();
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
        <KpiCard label={copy.openReports} value={String(openReports)} hint={copy.openReportsHint} />
        <KpiCard label={copy.repeatHosts} value={`${demo.repeatPct}%`} hint={copy.repeatHostsHint} />
      </div>
      <CityPresence cities={demo.cities} title={copy.cityPresence} note={copy.cityPresenceNote} />
    </section>
  );
}
