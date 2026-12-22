import Link from "next/link";

import { AdminReviewButtons } from "@/app/admin/admin-review-buttons";
import { surfaceClassName, textLinkClassName } from "@/components/styles";
import { requireRole } from "@/lib/auth";
import { isApplicationStatus } from "@/lib/cook-application";
import { fill } from "@/lib/i18n/config";
import { getCopy, roleLabel } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { createClient } from "@/lib/supabase/server";

const pageSize = 20;

function readPage(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number(raw);

  if (!raw || !Number.isInteger(page) || page < 1 || page > 500) {
    return 1;
  }

  return page;
}

type AdminRequest = {
  id: string;
  reason: string;
  applicantName: string;
  applicantRole: string;
};

export async function PendingAdminApplications({
  searchParams,
}: {
  searchParams: Promise<{ admins?: string | string[] }>;
}) {
  const result = await requireRole("admin");

  if (result.status !== "ok" || result.profile.role !== "super_admin") {
    return null;
  }

  const copy = getCopy(await getLocale());
  const page = readPage((await searchParams).admins);
  const from = (page - 1) * pageSize;
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from("admin_applications")
    .select(
      "id, reason, status, applicant:profiles!user_id(full_name, role)",
      { count: "exact" },
    )
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (error) {
    return <p>{copy.couldNotLoadAdminApplications}</p>;
  }

  const applications = (data ?? []).flatMap((row) => readAdminRequest(row));
  const total = count ?? applications.length;
  const hasNext = from + applications.length < total;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-navy">{copy.adminApplicationsTitle}</h2>
        <p className="text-sm text-muted">{copy.adminApplicationsBody}</p>
      </div>
      {applications.length === 0 ? (
        <p>{page === 1 ? copy.noAdminApplications : copy.noAdminApplicationsPage}</p>
      ) : (
        <ul className="grid gap-3">
          {applications.map((application) => (
            <li key={application.id} className={`flex flex-col gap-3 ${surfaceClassName} p-5`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="font-semibold text-navy">
                  {fill(copy.requestedBy, { name: application.applicantName })}
                </p>
                <span className="rounded-full bg-copper/15 px-3 py-1 text-xs font-medium text-copper">
                  {roleLabel(copy, application.applicantRole)}
                </span>
              </div>
              <p className="text-sm leading-6 text-ink">{application.reason}</p>
              <AdminReviewButtons applicationId={application.id} />
            </li>
          ))}
        </ul>
      )}
      {page > 1 || hasNext ? (
        <div className="flex gap-4 text-sm">
          {page > 1 ? (
            <Link
              href={page === 2 ? "/admin" : `/admin?admins=${page - 1}`}
              className={textLinkClassName}
            >
              {copy.previous}
            </Link>
          ) : null}
          {hasNext ? (
            <Link href={`/admin?admins=${page + 1}`} className={textLinkClassName}>
              {copy.next}
            </Link>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function readAdminRequest(row: {
  id: unknown;
  reason: unknown;
  status: unknown;
  applicant: unknown;
}): AdminRequest[] {
  const applicant = Array.isArray(row.applicant) ? row.applicant[0] : row.applicant;
  if (
    typeof row.id !== "string" ||
    typeof row.reason !== "string" ||
    !isApplicationStatus(row.status) ||
    !applicant ||
    typeof applicant !== "object"
  ) {
    return [];
  }

  const profile = applicant as { full_name?: unknown; role?: unknown };
  if (typeof profile.full_name !== "string" || typeof profile.role !== "string") {
    return [];
  }

  return [
    {
      id: row.id,
      reason: row.reason,
      applicantName: profile.full_name,
      applicantRole: profile.role,
    },
  ];
}
