import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { LoginForm } from "@/app/login/login-form";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { textLinkClassName } from "@/components/styles";
import { getProfile, roleHome } from "@/lib/auth";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

export const metadata: Metadata = {
  title: "Log in",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  return (
    <PageMain>
      <Suspense fallback={<LoadingText />}>
        <LoginBody searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}

async function LoginBody({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const profile = await getProfile();
  if (profile) {
    redirect(roleHome(profile.role));
  }

  const copy = getCopy(await getLocale());
  const params = await searchParams;
  const error = Array.isArray(params.error) ? params.error[0] : params.error;

  return (
    <>
      <PageHeader title={copy.logIn} />
      {error === "confirm" ? (
        <p className="text-sm text-danger" role="alert">
          {copy.confirmInvalid}
        </p>
      ) : null}
      <LoginForm />
      <p className="text-sm text-ink">
        <Link href="/forgot-password" className={textLinkClassName}>
          {copy.forgotPassword}
        </Link>
      </p>
      <p className="flex flex-col gap-2 text-sm text-ink">
        <span>{copy.noAccount}</span>
        <span className="flex flex-wrap gap-x-4 gap-y-2">
          <Link href="/signup?as=host" className={textLinkClassName}>
            {copy.connectHost}
          </Link>
          <Link href="/signup?as=cook" className={textLinkClassName}>
            {copy.connectCook}
          </Link>
        </span>
      </p>
    </>
  );
}
