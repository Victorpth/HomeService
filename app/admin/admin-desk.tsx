import { ReviewVisibilityForm, SuspendForm } from "@/app/admin/moderation-buttons";
import { Stars } from "@/components/rating";
import { surfaceClassName } from "@/components/styles";
import { requireRole } from "@/lib/auth";
import { readAdminDesk } from "@/lib/admin-desk";
import { formatWhen } from "@/lib/bookings";

export async function AdminDesk() {
  const result = await requireRole("admin");

  if (result.status !== "ok") {
    return null;
  }

  const desk = await readAdminDesk();

  if (!desk) {
    return <p>We could not load the admin desk.</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Hosts" value={String(desk.hosts)} />
        <Stat label="Cooks" value={String(desk.cooks)} featured />
        <Stat label="Applications waiting" value={String(desk.pending)} />
        <Stat label="Commission kept" value={`${desk.commission} EUR`} />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold text-navy">Reports</h2>
          <p className="text-sm text-muted">
            A host or a cook can be suspended after a report of bad behavior.
          </p>
        </div>
        {desk.reports.length === 0 ? (
          <p>No reports yet.</p>
        ) : (
          <ul className="grid gap-3">
            {desk.reports.map((report) => (
              <li key={report.id} className={`flex flex-col gap-3 ${surfaceClassName} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <p className="font-semibold text-navy">
                      {report.targetName}
                      <span className="ml-2 text-xs font-medium tracking-wide text-muted uppercase">
                        {report.targetRole}
                      </span>
                    </p>
                    <p className="text-sm text-muted">
                      Reported by {report.reporterName} · {formatWhen(report.createdAt)}
                    </p>
                  </div>
                  {report.suspended ? <Pill>Suspended</Pill> : null}
                </div>
                <p className="text-sm leading-6 text-ink">{report.reason}</p>
                <SuspendForm
                  targetId={report.targetId}
                  suspended={report.suspended}
                  suggestedReason={report.reason}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-navy">Accounts</h2>
        <ul className="grid gap-3 lg:grid-cols-2">
          {desk.accounts.map((account) => (
            <li key={account.id} className={`flex flex-col gap-3 ${surfaceClassName} p-5`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <p className="font-semibold text-navy">{account.fullName}</p>
                  <p className="text-sm text-muted">
                    {account.role}
                    {account.reportCount > 0
                      ? ` · ${account.reportCount} ${account.reportCount === 1 ? "report" : "reports"}`
                      : ""}
                    {isDemo(account.fullName) ? " · Demo account" : ""}
                  </p>
                </div>
                {account.suspended ? <Pill>Suspended</Pill> : null}
              </div>
              <SuspendForm targetId={account.id} suspended={account.suspended} />
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold text-navy">Reviews</h2>
          <p className="text-sm text-muted">
            A hidden comment stays off the cook’s public page. You can show it again.
          </p>
        </div>
        {desk.reviews.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          <ul className="grid gap-3">
            {desk.reviews.map((review) => (
              <li key={review.id} className={`flex flex-col gap-3 ${surfaceClassName} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <p className="font-semibold text-navy">{review.cookName}</p>
                    <p className="text-sm text-muted">
                      {review.hostName} · {formatWhen(review.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Stars value={review.rating} />
                    {review.status === "hidden" ? <Pill>Hidden</Pill> : null}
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

function Stat({
  label,
  value,
  featured = false,
}: {
  label: string;
  value: string;
  featured?: boolean;
}) {
  return (
    <div className={`${featured ? "bg-navy text-paper" : surfaceClassName} flex flex-col gap-1 rounded-2xl p-5`}>
      <p className={`text-sm ${featured ? "text-paper/70" : "text-muted"}`}>{label}</p>
      <p className={`text-3xl font-semibold tracking-tight ${featured ? "text-paper" : "text-navy"}`}>
        {value}
      </p>
    </div>
  );
}

function Pill({ children }: { children: string }) {
  return (
    <span className="rounded-full bg-copper/15 px-3 py-1 text-xs font-medium text-copper">{children}</span>
  );
}

function isDemo(name: string) {
  return name.includes("Demo");
}
