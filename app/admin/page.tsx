import { Suspense } from "react";

import { AdminDesk } from "@/app/admin/admin-desk";
import { PendingApplications } from "@/app/admin/pending-applications";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { RolePanel } from "@/components/role-panel";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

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
      <Suspense fallback={<LoadingText />}>
        <AdminHeader />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <RolePanel role="admin" />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <AdminDesk />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <PendingApplications searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}

async function AdminHeader() {
  const copy = getCopy(await getLocale());
  return <PageHeader title={copy.adminTitle} description={copy.adminBody} />;
}
