"use server";

import { refresh } from "next/cache";

import { getLiveAccount, isStaff } from "@/lib/auth";
import { serverCopy } from "@/lib/i18n/server-copy";
import { notifyApplicationDecision } from "@/lib/notify-application";
import { createClient } from "@/lib/supabase/server";

const applicationIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ReviewState = {
  message?: string;
};

export async function reviewApplication(
  _state: ReviewState | null,
  formData: FormData,
): Promise<ReviewState> {
  const copy = await serverCopy();
  const account = await getLiveAccount();

  if (account.status !== "ok" || !isStaff(account.profile.role)) {
    return { message: copy.missingProfile };
  }

  const decision = formData.get("decision");
  const applicationId = formData.get("applicationId");

  if (decision !== "approved" && decision !== "rejected") {
    return { message: copy.errors.updateApplication };
  }

  if (typeof applicationId !== "string" || !applicationIdPattern.test(applicationId)) {
    return { message: copy.errors.applicationGone };
  }

  const supabase = await createClient();
  const { data: application } = await supabase
    .from("cook_applications")
    .select("user_id")
    .eq("id", applicationId)
    .eq("status", "pending")
    .maybeSingle();

  const { error } = await supabase.rpc("review_cook_application", {
    application_id: applicationId,
    decision,
    admin_id: account.profile.id,
  });

  if (error) {
    if (error.message?.includes("not pending")) {
      return { message: copy.errors.applicationGone };
    }

    return { message: copy.errors.updateApplication };
  }

  if (typeof application?.user_id === "string") {
    await notifyApplicationDecision(
      application.user_id,
      decision === "approved" ? "cook_approved" : "cook_rejected",
      decision === "approved" ? "Your cook application was approved." : "Your cook application was rejected.",
    );
  }

  refresh();
  return {};
}
