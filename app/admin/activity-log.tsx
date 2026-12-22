import Link from "next/link";

import { surfaceClassName, textLinkClassName } from "@/components/styles";
import { auditPageSize, readAdminAudit, type AuditAction } from "@/lib/admin-audit";
import { isSuperAdmin, requireRole } from "@/lib/auth";
import { formatWhen } from "@/lib/bookings";
import { readPage } from "@/lib/cook-profile";
import { fill } from "@/lib/i18n/config";
import { getCopy, type Copy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

export async function ActivityLog({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; audit?: string | string[] }>;
}) {
  const result = await requireRole("admin");
  if (result.status !== "ok" || !isSuperAdmin(result.profile.role)) {
    return null;
  }

  const locale = await getLocale();
  const copy = getCopy(locale);
  const params = await searchParams;
  const page = readPage(params.audit);
  const applicationsPage = readPage(params.page);
  const audit = await readAdminAudit(page);

  if (!audit) {
    return <p>{copy.couldNotLoadActivity}</p>;
  }

  const hasNext = page * auditPageSize < audit.total;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-navy">{copy.activityTitle}</h2>
        <p className="text-sm text-muted">{copy.activityBody}</p>
      </div>
      {audit.rows.length === 0 ? (
        <p>{page === 1 ? copy.noActivity : copy.noActivityPage}</p>
      ) : (
        <ul className="grid gap-3">
          {audit.rows.map((row) => (
            <li key={row.id} className={`flex flex-col gap-2 ${surfaceClassName} p-5`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="font-semibold text-navy">{row.recordLabel || copy.auditUnknownRecord}</p>
                <span className="rounded-full bg-copper/15 px-3 py-1 text-xs font-medium text-copper">
                  {actionLabel(copy, row.action)}
                </span>
              </div>
              <p className="text-sm text-muted">
                {fill(copy.auditBy, { name: row.adminName, when: formatWhen(row.createdAt, locale) })}
              </p>
              {row.beforeValue || row.afterValue ? (
                <p className="text-sm text-ink">
                  {fill(copy.auditChange, {
                    before: valueLabel(copy, row.beforeValue),
                    after: valueLabel(copy, row.afterValue),
                  })}
                </p>
              ) : null}
              {row.detail ? <p className="text-sm leading-6 text-ink">{row.detail}</p> : null}
            </li>
          ))}
        </ul>
      )}
      {page > 1 || hasNext ? (
        <div className="flex gap-4 text-sm">
          {page > 1 ? (
            <Link href={auditHref(page - 1, applicationsPage)} className={textLinkClassName}>
              {copy.previous}
            </Link>
          ) : null}
          {hasNext ? (
            <Link href={auditHref(page + 1, applicationsPage)} className={textLinkClassName}>
              {copy.next}
            </Link>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function actionLabel(copy: Copy, action: AuditAction) {
  if (action === "approve_cook") return copy.auditApproveCook;
  if (action === "reject_cook") return copy.auditRejectCook;
  if (action === "hide_review") return copy.auditHideReview;
  if (action === "show_review") return copy.auditShowReview;
  if (action === "suspend_account") return copy.auditSuspend;
  if (action === "restore_account") return copy.auditRestore;
  if (action === "approve_admin") return copy.auditApproveAdmin;
  return copy.auditRejectAdmin;
}

function valueLabel(copy: Copy, value: string) {
  if (value === "pending") return copy.auditPending;
  if (value === "approved") return copy.auditApproved;
  if (value === "rejected") return copy.auditRejected;
  if (value === "visible") return copy.auditVisible;
  if (value === "hidden") return copy.hidden;
  if (value === "active") return copy.auditActive;
  if (value === "suspended") return copy.suspended;
  if (value === "host") return copy.roleHost;
  if (value === "cook") return copy.roleCook;
  if (value === "admin") return copy.roleAdmin;
  if (value === "super_admin") return copy.roleSuperAdmin;
  return value || copy.auditUnknownRecord;
}

function auditHref(auditPage: number, applicationsPage: number) {
  const params = new URLSearchParams();
  if (applicationsPage > 1) {
    params.set("page", String(applicationsPage));
  }
  if (auditPage > 1) {
    params.set("audit", String(auditPage));
  }
  const query = params.toString();
  return query ? `/admin?${query}` : "/admin";
}
