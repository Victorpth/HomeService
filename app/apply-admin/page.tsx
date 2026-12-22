import { redirect } from "next/navigation";
import { Suspense } from "react";

import { signOut } from "@/app/actions/sign-out";
import { ApplyAdminForm } from "@/app/apply-admin/apply-admin-form";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { primaryButtonClassName, surfaceClassName } from "@/components/styles";
import { getLiveAccount, isStaff, roleHome } from "@/lib/auth";
import { isApplicationStatus } from "@/lib/cook-application";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Apply as admin",
};

export default function ApplyAdminPage() {
  return (
    <PageMain width="xl">
      <Suspense fallback={<LoadingText />}>
        <ApplyAdminPanel />
      </Suspense>
    </PageMain>
  );
}

async function ApplyAdminPanel() {
  const copy = getCopy(await getLocale());
  const account = await getLiveAccount();

  if (account.status === "anonymous") {
    redirect("/login");
  }

  if (account.status === "missing") {
    return (
      <div className={`flex flex-col gap-4 ${surfaceClassName} p-6`}>
        <p>{copy.missingProfile}</p>
        <form action={signOut}>
          <button type="submit" className={primaryButtonClassName}>
            {copy.signOut}
          </button>
        </form>
      </div>
    );
  }

  if (isStaff(account.profile.role)) {
    redirect(roleHome(account.profile.role));
  }

  const backHref = account.profile.role === "cook" ? "/cook" : "/host";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("admin_applications")
    .select("status, reason, created_at")
    .eq("user_id", account.profile.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return (
      <>
        <PageHeader title={copy.applyAdminTitle} backHref={backHref} backLabel={copy.backToPage} />
        <p>{copy.couldNotLoadAdminApplication}</p>
      </>
    );
  }

  const status = data && isApplicationStatus(data.status) ? data.status : null;

  return (
    <>
      <PageHeader
        title={copy.applyAdminTitle}
        description={copy.applyAdminBody}
        backHref={backHref}
        backLabel={copy.backToPage}
      />
      <div className="flex flex-col gap-6">
        {status === "pending" ? (
          <div className={`flex flex-col gap-3 ${surfaceClassName} p-6`}>
            <p>{copy.adminApplicationPending}</p>
            {typeof data?.reason === "string" ? (
              <p className="text-sm leading-6 text-ink">{data.reason}</p>
            ) : null}
          </div>
        ) : null}
        {status === "approved" ? (
          <p className={`${surfaceClassName} p-6`}>{copy.adminApplicationApproved}</p>
        ) : null}
        {status === "rejected" ? (
          <>
            <p className={`${surfaceClassName} p-5 text-sm`}>{copy.adminApplicationRejected}</p>
            <ApplyAdminForm />
          </>
        ) : null}
        {!status ? <ApplyAdminForm /> : null}
      </div>
    </>
  );
}
