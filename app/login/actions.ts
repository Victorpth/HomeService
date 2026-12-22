"use server";

import { redirect } from "next/navigation";

import { isRole, roleHome } from "@/lib/auth";
import { serverCopy } from "@/lib/i18n/server-copy";
import { createClient } from "@/lib/supabase/server";
import { readText, validateCredentials, type FieldErrors } from "@/lib/validation";

export type LoginState = {
  message?: string;
  fieldErrors?: FieldErrors;
};

export async function login(
  _state: LoginState | null,
  formData: FormData,
): Promise<LoginState> {
  const copy = await serverCopy();
  const validated = validateCredentials({
    email: readText(formData, "email"),
    password: readText(formData, "password"),
  }, copy.errors);

  if (Object.keys(validated.fieldErrors).length > 0) {
    return { fieldErrors: validated.fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: validated.email,
    password: validated.password,
  });

  if (error) {
    if (error.code === "email_not_confirmed") {
      return { message: copy.errors.confirmEmail };
    }

    if (error.code === "invalid_credentials") {
      return { message: copy.errors.badLogin };
    }

    return { message: copy.errors.loginFailed };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError || !profile || !isRole(profile.role)) {
    return { message: copy.missingProfile };
  }

  redirect(roleHome(profile.role));
}
