import { redirect } from "next/navigation";
import { Suspense } from "react";

import { signOut } from "@/app/actions/sign-out";
import { ApplyForm } from "@/app/apply/apply-form";
import { ApplicationSummary } from "@/components/application-summary";
import { PageHeader, PageMain } from "@/components/page-header";
import { primaryButtonClassName, surfaceClassName } from "@/components/styles";
import { getLiveAccount, roleHome } from "@/lib/auth";
import { readCookApplication } from "@/lib/cook-application";
import { signCvUrl } from "@/lib/cv-url";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Apply",
};

export default function ApplyPage() {
  return (
    <PageMain width="xl">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <ApplyPanel />
      </Suspense>
    </PageMain>
  );
}

async function ApplyPanel() {
  const account = await getLiveAccount();

  if (account.status === "anonymous") {
    redirect("/login");
  }

  if (account.status === "missing") {
    return (
      <div className={`flex flex-col gap-4 ${surfaceClassName} p-6`}>
        <p>We could not find your profile.</p>
        <form action={signOut}>
          <button type="submit" className={primaryButtonClassName}>
            Sign out
          </button>
        </form>
      </div>
    );
  }

  if (account.profile.role === "admin") {
    redirect(roleHome("admin"));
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
      "id, bio, specialties, cuisine_origin, zone, base_price_eur, photo_paths, cv_path, status, created_at",
    )
    .eq("user_id", account.profile.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return (
      <>
        <PageHeader title="Apply to cook" backHref={backHref} backLabel="Back to my page" />
        <p>We could not load your application.</p>
      </>
    );
  }

  const application = data ? readCookApplication(data) : null;

  if (data && !application) {
    return (
      <>
        <PageHeader title="Apply to cook" backHref={backHref} backLabel="Back to my page" />
        <p>We could not load your application.</p>
      </>
    );
  }

  if (application?.status === "pending" || application?.status === "approved") {
    const cvUrl = await signCvUrl(application.cvPath);
    return (
      <>
        <PageHeader title="Apply to cook" backHref={backHref} backLabel="Back to my page" />
        <ApplicationSummary application={application} cvUrl={cvUrl} />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Apply to cook" backHref={backHref} backLabel="Back to my page" />
      <div className="flex flex-col gap-6">
        {application?.status === "rejected" ? (
          <p className={`${surfaceClassName} p-5 text-sm`}>
            Your last application was rejected. You can send a new one.
          </p>
        ) : null}
        <ApplyForm />
      </div>
    </>
  );
}
