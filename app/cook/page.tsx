import { Suspense } from "react";

import { OrdersPanel } from "@/app/cook/orders-panel";
import { CookStudio } from "@/app/cook/cook-studio";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { RolePanel } from "@/components/role-panel";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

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
      <Suspense fallback={<LoadingText />}>
        <CookHeader />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <RolePanel role="cook" />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <OrdersPanel searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <CookStudio searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}

async function CookHeader() {
  const copy = getCopy(await getLocale());
  return <PageHeader title={copy.cookTitle} description={copy.cookBody} />;
}
