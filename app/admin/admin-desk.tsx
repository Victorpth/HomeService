import { ReviewVisibilityForm, SuspendForm } from "@/app/admin/moderation-buttons";
import { AdminKpis } from "@/components/kpis/admin-kpis";
import { Stars } from "@/components/rating";
import { surfaceClassName } from "@/components/styles";
import { isSuperAdmin, requireRole } from "@/lib/auth";
import { readAdminDesk } from "@/lib/admin-desk";
import { formatWhen } from "@/lib/bookings";
import { readListedCooks, suspendedCatalogKeys } from "@/lib/catalog";
import { dateKeyInParis } from "@/lib/calendar";
import { fill } from "@/lib/i18n/config";
import { getCopy, roleLabel } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { platformKpis } from "@/lib/kpis";
import { readPlatformFacts, readRepeatHostPct } from "@/lib/platform-facts";

export async function AdminDesk() {
  const result = await requireRole("admin");

  if (result.status !== "ok") {
    return null;
  }

  const locale = await getLocale();
  const copy = getCopy(locale);
  const [desk, cooks, hiddenIds, facts, repeatPct] = await Promise.all([
    readAdminDesk(),
    readListedCooks(),
    suspendedCatalogKeys(),
    readPlatformFacts(),
    readRepeatHostPct(),
  ]);
  const canSuspend = isSuperAdmin(result.profile.role);
  const figures = platformKpis(cooks, hiddenIds, {
    today: dateKeyInParis(),
    createdAtById: facts.createdAtById,
    finishedMeals: facts.finishedMeals,
  });

  if (!desk) {
    return <p>{copy.couldNotLoadDesk}</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      <AdminKpis
        hosts={desk.hosts}
        cooks={figures.cooks}
        pending={desk.pending}
        openReports={desk.reports.filter((report) => !report.suspended).length}
        repeatPct={repeatPct}
        cities={figures.cities}
      />

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold text-navy">{copy.reports}</h2>
          <p className="text-sm text-muted">{canSuspend ? copy.reportsBody : copy.reportsBodyAdmin}</p>
        </div>
        {desk.reports.length === 0 ? (
          <p>{copy.noReports}</p>
        ) : (
          <ul className="grid gap-3">
            {desk.reports.map((report) => (
              <li key={report.id} className={`flex flex-col gap-3 ${surfaceClassName} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <p className="font-semibold text-navy">
                      {report.targetName}
                      <span className="ml-2 text-xs font-medium tracking-wide text-muted uppercase">
                        {roleLabel(copy, report.targetRole)}
                      </span>
                    </p>
                    <p className="text-sm text-muted">
                      {fill(copy.reportedBy, { name: report.reporterName, when: formatWhen(report.createdAt, locale) })}
                    </p>
                  </div>
                  {report.suspended ? <Pill>{copy.suspended}</Pill> : null}
                </div>
                <p className="text-sm leading-6 text-ink">{report.reason}</p>
                {canSuspend ? (
                  <SuspendForm
                    targetId={report.targetId}
                    catalogKey={report.catalogKey}
                    suspended={report.suspended}
                    suggestedReason={report.reason}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold text-navy">{copy.reviews}</h2>
          <p className="text-sm text-muted">{copy.reviewsAdminBody}</p>
        </div>
        {desk.reviews.length === 0 ? (
          <p>{copy.noReviews}</p>
        ) : (
          <ul className="grid gap-3">
            {desk.reviews.map((review) => (
              <li key={review.id} className={`flex flex-col gap-3 ${surfaceClassName} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <p className="font-semibold text-navy">{review.cookName}</p>
                    <p className="text-sm text-muted">
                      {review.hostName} · {formatWhen(review.createdAt, locale)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Stars value={review.rating} />
                    {review.status === "hidden" ? <Pill>{copy.hidden}</Pill> : null}
                  </div>
                </div>
                <p className="text-sm leading-6 text-ink">{review.comment}</p>
                <ReviewVisibilityForm reviewId={review.id} hidden={review.status === "hidden"} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Pill({ children }: { children: string }) {
  return (
    <span className="rounded-full bg-copper/15 px-3 py-1 text-xs font-medium text-copper">{children}</span>
  );
}

