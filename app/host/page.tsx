import { Suspense } from "react";

import { HostHome } from "@/app/host/host-home";
import { RolePanel } from "@/components/role-panel";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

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
      <Suspense fallback={<LoadingText />}>
        <HostHeader />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <RolePanel role="host" />
      </Suspense>
      <Suspense fallback={<LoadingText />}>
        <HostHome searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}

async function HostHeader() {
  const copy = getCopy(await getLocale());
  return <PageHeader title={copy.hostTitle} description={copy.hostBody} />;
}
