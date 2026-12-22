"use client";

import { LineChart } from "@/components/kpis/line-chart";
import { MetricChart } from "@/components/kpis/metric-chart";
import { PieChart } from "@/components/kpis/pie-chart";
import { useI18n } from "@/components/i18n/locale-provider";
import type { AdminDashboard } from "@/lib/admin-dashboard-types";
import { fill } from "@/lib/i18n/config";
import { cuisineLabelFor } from "@/lib/i18n/copy";
import { euroLabel } from "@/lib/pricing";

export function DashboardCharts({ dashboard }: { dashboard: AdminDashboard }) {
  const { locale, copy } = useI18n();
  const points = dashboard.days.length > 0 ? dashboard.days : [{ day: dashboard.from, meals: 0, volume: 0 }];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <MetricChart
        title={dashboard.groupedByMonth ? copy.dashboardBarMonthTitle : copy.dashboardBarTitle}
        note={dashboard.groupedByMonth ? copy.dashboardBarMonthNote : copy.dashboardBarNote}
        points={points.map((day) => ({ key: day.day, value: day.meals }))}
        formatValue={(value) => fill(copy.mealMany, { count: value })}
        formatLabel={(key) => shortLabel(key, locale)}
        formatTick={
          dashboard.groupedByMonth
            ? undefined
            : (key, index) => dayTick(key, index, points.map((day) => day.day), locale)
        }
      />
      <PieChart
        title={copy.dashboardPieTitle}
        note={copy.dashboardPieNote}
        slices={dashboard.cuisines
          .filter((row) => row.count > 0)
          .map((row) => ({
            key: row.cuisine,
            label: cuisineLabelFor(copy, row.cuisine),
            value: row.count,
          }))}
      />
      <div className="lg:col-span-2">
        <LineChart
          title={dashboard.groupedByMonth ? copy.dashboardLineMonthTitle : copy.dashboardLineTitle}
          note={dashboard.groupedByMonth ? copy.dashboardLineMonthNote : copy.dashboardLineNote}
          points={points.map((day) => ({ key: day.day, value: day.volume }))}
          formatValue={(value) => euroLabel(value, locale)}
          formatLabel={(key) => shortLabel(key, locale)}
          formatTick={
            dashboard.groupedByMonth
              ? undefined
              : (key, index) => dayTick(key, index, points.map((day) => day.day), locale)
          }
        />
      </div>
    </div>
  );
}

function shortLabel(key: string, locale: string) {
  const date = new Date(`${key.length === 7 ? `${key}-01` : key}T12:00:00Z`);
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    day: key.length === 7 ? undefined : "numeric",
    month: "short",
  }).format(date);
}

function dayTick(key: string, index: number, keys: string[], locale: string) {
  const date = new Date(`${key}T12:00:00Z`);
  const monthChanged = index === 0 || key.slice(0, 7) !== keys[index - 1]?.slice(0, 7);

  return {
    label: new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", {
      day: "numeric",
    }).format(date),
    caption: monthChanged
      ? new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", {
          month: "short",
        }).format(date)
      : undefined,
  };
}
