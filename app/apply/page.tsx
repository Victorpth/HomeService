import { redirect } from "next/navigation";
import { Suspense } from "react";

import { signOut } from "@/app/actions/sign-out";
import { ApplyForm } from "@/app/apply/apply-form";
import { ApplicationSummary } from "@/components/application-summary";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { primaryButtonClassName, surfaceClassName } from "@/components/styles";
import { getLiveAccount, isStaff, roleHome } from "@/lib/auth";
import { readCookApplication } from "@/lib/cook-application";
import { signCvUrl } from "@/lib/cv-url";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Apply",
};

export default function ApplyPage() {
  return (
    <PageMain width="xl">
      <Suspense fallback={<LoadingText />}>
        <ApplyPanel />
      </Suspense>
    </PageMain>
  );
}

async function ApplyPanel() {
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

  const supabase = await createClient();

  if (account.profile.role === "cook") {
    const { data: cookProfile } = await supabase
      .from("cooks")
      .select("id")
      .eq("id", account.profile.id)
      .maybeSingle();

    if (cookProfile) {
      redirect("/cook");
    }
  } else if (account.profile.role !== "host") {
    redirect(roleHome(account.profile.role));
  }

  const backHref = account.profile.role === "cook" ? "/cook" : "/host";
  const { data, error } = await supabase
    .from("cook_applications")
    .select(
      "id, bio, specialties, bio_zh, specialties_zh, cuisine_origin, zone, base_price_eur, photo_paths, cv_path, status, created_at",
    )
    .eq("user_id", account.profile.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return (
      <>
        <PageHeader title={copy.applyTitle} backHref={backHref} backLabel={copy.backToPage} />
        <p>{copy.couldNotLoadApplication}</p>
      </>
    );
  }

  const application = data ? readCookApplication(data) : null;

  if (data && !application) {
    return (
      <>
        <PageHeader title={copy.applyTitle} backHref={backHref} backLabel={copy.backToPage} />
        <p>{copy.couldNotLoadApplication}</p>
      </>
    );
  }

  if (application?.status === "pending" || application?.status === "approved") {
    const cvUrl = await signCvUrl(application.cvPath);
    return (
      <>
        <PageHeader title={copy.applyTitle} backHref={backHref} backLabel={copy.backToPage} />
        <ApplicationSummary application={application} cvUrl={cvUrl} />
      </>
    );
  }

  return (
    <>
      <PageHeader title={copy.applyTitle} backHref={backHref} backLabel={copy.backToPage} />
      <div className="flex flex-col gap-6">
        {application?.status === "rejected" ? (
          <p className={`${surfaceClassName} p-5 text-sm`}>
            {copy.rejectedApplication}
          </p>
        ) : null}
        <ApplyForm />
      </div>
    </>
  );
}
