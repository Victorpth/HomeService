"use server";

import { refresh } from "next/cache";

import { getLiveAccount } from "@/lib/auth";
import { serverCopy } from "@/lib/i18n/server-copy";
import { createClient } from "@/lib/supabase/server";

const applicationIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type AdminReviewState = {
  message?: string;
};

export async function reviewAdminApplication(
  _state: AdminReviewState | null,
  formData: FormData,
): Promise<AdminReviewState> {
  const copy = await serverCopy();
  const account = await getLiveAccount();

  if (account.status !== "ok" || account.profile.role !== "super_admin") {
    return { message: copy.missingProfile };
  }

  const decision = formData.get("decision");
  const applicationId = formData.get("applicationId");

  if (decision !== "approved" && decision !== "rejected") {
    return { message: copy.errors.updateApplication };
  }

  if (typeof applicationId !== "string" || !applicationIdPattern.test(applicationId)) {
    return { message: copy.errors.adminApplyGone };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("review_admin_application", {
    application_id: applicationId,
    decision,
  });

  if (error) {
    if (error.message.includes("no longer waiting")) {
      return { message: copy.errors.adminApplyGone };
    }

    return { message: copy.errors.updateApplication };
  }

  refresh();
  return {};
}
