import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SignupForm } from "@/app/signup/signup-form";
import { PageHeader, PageMain } from "@/components/page-header";
import { textLinkClassName } from "@/components/styles";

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
      <PageHeader
        title="Create your account"
        description="Choose a host account or a cook account."
      />
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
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

  return (
    <>
      <SignupForm initialRole={initialRole} />
      <p className="text-sm text-ink">
        Already have an account?{" "}
        <Link href="/login" className={textLinkClassName}>
          Log in
        </Link>
      </p>
    </>
  );
}
