"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import { getLiveAccount, isStaff, roleHome } from "@/lib/auth";
import { serverCopy } from "@/lib/i18n/server-copy";
import { createClient } from "@/lib/supabase/server";
import { readText } from "@/lib/validation";

export type AdminApplyState = {
  message?: string;
  fieldErrors?: { reason?: string };
};

export async function applyToAdmin(
  _state: AdminApplyState | null,
  formData: FormData,
): Promise<AdminApplyState> {
  const copy = await serverCopy();
  const account = await getLiveAccount();

  if (account.status === "anonymous") {
    redirect("/login");
  }

  if (account.status === "missing") {
    return { message: copy.missingProfile };
  }

  if (isStaff(account.profile.role)) {
    redirect(roleHome(account.profile.role));
  }

  const reason = readText(formData, "reason").trim();
  if (reason.length < 10 || reason.length > 500) {
    return { fieldErrors: { reason: copy.errors.adminReason } };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("apply_for_admin", { reason });

  if (error) {
    if (error.message.includes("already waiting")) {
      return { message: copy.errors.adminApplyPending };
    }

    if (error.message.includes("say why")) {
      return { fieldErrors: { reason: copy.errors.adminReason } };
    }

    return { message: copy.errors.adminApplyFailed };
  }

  refresh();
  return {};
}
