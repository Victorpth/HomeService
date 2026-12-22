import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { ResetPasswordForm } from "@/app/reset-password/reset-password-form";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { getLiveAccount } from "@/lib/auth";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

export const metadata: Metadata = {
  title: "Reset password",
};

export default function ResetPasswordPage() {
  return (
    <PageMain>
      <Suspense fallback={<LoadingText />}>
        <ResetPasswordBody />
      </Suspense>
    </PageMain>
  );
}

async function ResetPasswordBody() {
  const account = await getLiveAccount();
  if (account.status === "anonymous") {
    redirect("/forgot-password");
  }

  const copy = getCopy(await getLocale());

  return (
    <>
      <PageHeader title={copy.resetPasswordTitle} description={copy.resetPasswordBody} />
      <ResetPasswordForm />
    </>
  );
}
