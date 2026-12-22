import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ForgotPasswordForm } from "@/app/forgot-password/forgot-password-form";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { textLinkClassName } from "@/components/styles";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

export const metadata: Metadata = {
  title: "Forgot password",
};

export default function ForgotPasswordPage() {
  return (
    <PageMain>
      <Suspense fallback={<LoadingText />}>
        <ForgotPasswordBody />
      </Suspense>
    </PageMain>
  );
}

async function ForgotPasswordBody() {
  const copy = getCopy(await getLocale());

  return (
    <>
      <PageHeader title={copy.forgotPasswordTitle} description={copy.forgotPasswordBody} />
      <ForgotPasswordForm />
      <p className="text-sm text-ink">
        <Link href="/login" className={textLinkClassName}>
          {copy.logIn}
        </Link>
      </p>
    </>
  );
}
