import { Suspense } from "react";

import { OrdersPanel } from "@/app/cook/orders-panel";
import { CookStudio } from "@/app/cook/cook-studio";
import { PageHeader, PageMain } from "@/components/page-header";
import { RolePanel } from "@/components/role-panel";

export const metadata = {
  title: "Cook",
};

export default function CookPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; orders?: string | string[] }>;
}) {
  return (
    <PageMain width="5xl">
      <PageHeader
        title="My kitchen"
        description="See what you keep, answer requests, and keep your menu up to date."
      />
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <RolePanel role="cook" />
      </Suspense>
      <Suspense fallback={<p className="text-sm text-muted">Loading your orders…</p>}>
        <OrdersPanel searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<p className="text-sm text-muted">Loading your profile…</p>}>
        <CookStudio searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}
