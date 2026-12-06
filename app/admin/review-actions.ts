"use server";

import { refresh } from "next/cache";

import { getLiveAccount } from "@/lib/auth";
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
  const account = await getLiveAccount();

  if (account.status !== "ok" || account.profile.role !== "admin") {
    return { message: "We could not find your profile." };
  }

  const decision = formData.get("decision");
  const applicationId = formData.get("applicationId");

  if (decision !== "approved" && decision !== "rejected") {
    return { message: "Could not update this application. Try again." };
  }

  if (typeof applicationId !== "string" || !applicationIdPattern.test(applicationId)) {
    return { message: "This application is no longer waiting for review." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("review_cook_application", {
    application_id: applicationId,
    decision,
    admin_id: account.profile.id,
  });

  if (error) {
    if (error.message?.includes("not pending")) {
      return { message: "This application is no longer waiting for review." };
    }

    return { message: "Could not update this application. Try again." };
  }

  refresh();
  return {};
}
