import { Suspense } from "react";

import { ActivityLog } from "@/app/admin/activity-log";
import { AdminDesk } from "@/app/admin/admin-desk";
import { BookingsTable } from "@/app/admin/bookings-table";
import { DashboardPanel } from "@/app/admin/dashboard-panel";
import { PendingAdminApplications } from "@/app/admin/pending-admin-applications";
import { PendingApplications } from "@/app/admin/pending-applications";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { RolePanel } from "@/components/role-panel";
import { getLiveAccount, isSuperAdmin } from "@/lib/auth";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

export const metadata = {
  title: "Admin",
};

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string | string[];
    audit?: string | string[];
    admins?: string | string[];
    from?: string | string[];
    to?: string | string[];
    q?: string | string[];
    status?: string | string[];
    sort?: string | string[];
    cols?: string | string[];
    book?: string | string[];
  }>;
}) {
  return (
    <PageMain width="5xl">
      <Suspense fallback={<LoadingText />}>
        <AdminHeader />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <RolePanel role="admin" />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <DashboardPanel searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <BookingsTable searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <AdminDesk />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <ActivityLog searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <PendingAdminApplications searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <PendingApplications searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}

async function AdminHeader() {
  const copy = getCopy(await getLocale());
  const account = await getLiveAccount();
  const description =
    account.status === "ok" && isSuperAdmin(account.profile.role) ? copy.superAdminBody : copy.adminBody;
  return <PageHeader title={copy.adminTitle} description={description} />;
}
