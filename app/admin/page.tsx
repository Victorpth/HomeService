import { Suspense } from "react";

import { AdminDesk } from "@/app/admin/admin-desk";
import { PendingApplications } from "@/app/admin/pending-applications";
import { PageHeader, PageMain } from "@/components/page-header";
import { RolePanel } from "@/components/role-panel";

export const metadata = {
  title: "Admin",
};

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  return (
    <PageMain width="5xl">
      <PageHeader
        title="Admin"
        description="See the platform, review reports, and decide who stays visible."
      />
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <RolePanel role="admin" />
      </Suspense>
      <Suspense fallback={<p className="text-sm text-muted">Loading the desk…</p>}>
        <AdminDesk />
      </Suspense>
      <Suspense fallback={<p className="text-sm text-muted">Loading applications…</p>}>
        <PendingApplications searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}
