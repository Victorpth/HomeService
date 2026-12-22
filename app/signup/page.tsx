import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SignupForm } from "@/app/signup/signup-form";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { textLinkClassName } from "@/components/styles";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

export const metadata: Metadata = {
  title: "Sign up",
};

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ as?: string | string[] }>;
}) {
  return (
    <PageMain>
      <Suspense fallback={<LoadingText />}>
        <SignupBody searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}

async function SignupBody({
  searchParams,
}: {
  searchParams: Promise<{ as?: string | string[] }>;
}) {
  const params = await searchParams;
  const requested = Array.isArray(params.as) ? params.as[0] : params.as;
  const initialRole = requested === "host" || requested === "cook" ? requested : undefined;
  const copy = getCopy(await getLocale());

  return (
    <>
      <PageHeader title={copy.createAccount} description={copy.createAccountBody} />
      <SignupForm initialRole={initialRole} />
      <p className="text-sm text-ink">
        {copy.alreadyAccount}{" "}
        <Link href="/login" className={textLinkClassName}>
          {copy.logIn}
        </Link>
      </p>
    </>
  );
}
