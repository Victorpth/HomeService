import { Suspense } from "react";

import { HostHome } from "@/app/host/host-home";
import { RolePanel } from "@/components/role-panel";
import { PageHeader, PageMain } from "@/components/page-header";

export const metadata = {
  title: "Host",
};

export default function HostPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  return (
    <PageMain width="5xl">
      <PageHeader
        title="My page"
        description="Book a cook, follow the meal, then leave a review."
      />
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <RolePanel role="host" />
      </Suspense>
      <Suspense fallback={<p className="text-sm text-muted">Loading your bookings…</p>}>
        <HostHome searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}
