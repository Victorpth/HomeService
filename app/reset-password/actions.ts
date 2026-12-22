"use server";

import { redirect } from "next/navigation";

import { getLiveAccount, isRole, roleHome } from "@/lib/auth";
import { serverCopy } from "@/lib/i18n/server-copy";
import { createClient } from "@/lib/supabase/server";
import { readText, validateNewPassword, type FieldErrors } from "@/lib/validation";

export type ResetPasswordState = {
  message?: string;
  fieldErrors?: FieldErrors;
};

export async function updatePassword(
  _state: ResetPasswordState | null,
  formData: FormData,
): Promise<ResetPasswordState> {
  const copy = await serverCopy();
  const account = await getLiveAccount();

  if (account.status === "anonymous") {
    redirect("/forgot-password");
  }

  if (account.status === "missing") {
    return { message: copy.missingProfile };
  }

  const password = readText(formData, "password");
  const fieldErrors = validateNewPassword(
    password,
    readText(formData, "confirmPassword"),
    copy.errors,
  );

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    if (error.code === "weak_password") {
      return { fieldErrors: { password: copy.errors.weakPassword } };
    }

    return { message: copy.errors.resetFailed };
  }

  const role = account.profile.role;
  redirect(role === "cook" ? "/cook" : isRole(role) ? roleHome(role) : roleHome("host"));
}
