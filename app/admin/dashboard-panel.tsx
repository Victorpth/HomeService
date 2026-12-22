import { connection } from "next/server";

import { DashboardCharts } from "@/app/admin/dashboard-charts";
import { KpiCard } from "@/components/kpis/kpi-card";
import { fieldClassName, primaryButtonClassName } from "@/components/styles";
import { readAdminDashboard, readDashboardRange } from "@/lib/admin-dashboard";
import { requireRole } from "@/lib/auth";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { euroLabel } from "@/lib/pricing";

export async function DashboardPanel({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[]; to?: string | string[] }>;
}) {
  const result = await requireRole("admin");
  if (result.status !== "ok") {
    return null;
  }

  await connection();
  const locale = await getLocale();
  const copy = getCopy(locale);
  const params = await searchParams;
  const range = readDashboardRange(params.from, params.to);
  const dashboard = await readAdminDashboard(range.from, range.to);

  if (!dashboard) {
    return (
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-navy">{copy.dashboardTitle}</h2>
        <p className="text-sm text-muted">{copy.couldNotLoadDashboard}</p>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-navy">{copy.dashboardTitle}</h2>
        <p className="text-sm text-muted">{copy.dashboardBody}</p>
      </div>
      <form className="flex flex-wrap items-end gap-3" method="get">
        <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="from">
          {copy.dashboardFrom}
          <input
            id="from"
            name="from"
            type="date"
            defaultValue={range.from}
            className={fieldClassName}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="to">
          {copy.dashboardTo}
          <input id="to" name="to" type="date" defaultValue={range.to} className={fieldClassName} />
        </label>
        <button type="submit" className={primaryButtonClassName}>
          {copy.dashboardApply}
        </button>
      </form>
      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard featured label={copy.dashboardMeals} value={String(dashboard.meals)} hint={copy.dashboardMealsHint} />
        <KpiCard
          label={copy.dashboardVolume}
          value={euroLabel(dashboard.volume, locale)}
          hint={copy.dashboardVolumeHint}
        />
        <KpiCard
          label={copy.dashboardCommission}
          value={euroLabel(dashboard.commission, locale)}
          hint={copy.dashboardCommissionHint}
        />
      </div>
      <DashboardCharts dashboard={dashboard} />
    </section>
  );
}
