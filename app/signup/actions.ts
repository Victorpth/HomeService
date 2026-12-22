"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { roleHome, type Role } from "@/lib/auth";
import { serverCopy } from "@/lib/i18n/server-copy";
import { createClient } from "@/lib/supabase/server";
import {
  readText,
  validateCredentials,
  validateNewPassword,
  type FieldErrors,
} from "@/lib/validation";

function signupRole(value: string): Extract<Role, "host" | "cook"> | null {
  return value === "host" || value === "cook" ? value : null;
}

export type SignupState = {
  message?: string;
  fieldErrors?: FieldErrors;
};

export async function signup(
  _state: SignupState | null,
  formData: FormData,
): Promise<SignupState> {
  const copy = await serverCopy();
  const validated = validateCredentials({
    fullName: readText(formData, "fullName"),
    email: readText(formData, "email"),
    password: readText(formData, "password"),
  }, copy.errors);

  const accountRole = signupRole(readText(formData, "accountRole"));

  if (!accountRole) {
    validated.fieldErrors.accountRole = copy.errors.accountRole;
  }

  Object.assign(
    validated.fieldErrors,
    validateNewPassword(
      validated.password,
      readText(formData, "confirmPassword"),
      copy.errors,
    ),
  );

  if (Object.keys(validated.fieldErrors).length > 0) {
    return { fieldErrors: validated.fieldErrors };
  }

  const headerStore = await headers();
  const origin = headerStore.get("origin") ?? "http://localhost:3000";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: validated.email,
    password: validated.password,
    options: {
      data: { full_name: validated.fullName, account_role: accountRole },
      emailRedirectTo: `${origin}/auth/confirm`,
    },
  });

  if (error) {
    if (error.code === "email_address_invalid") {
      return { fieldErrors: { email: copy.errors.email } };
    }

    if (error.code === "weak_password") {
      return {
        fieldErrors: { password: copy.errors.weakPassword },
      };
    }

    if (error.code === "over_email_send_rate_limit") {
      return {
        message: copy.errors.emailRate,
      };
    }

    return { message: copy.errors.signupFailed };
  }

  if (data.session) {
    redirect(accountRole === "cook" ? "/apply" : roleHome("host"));
  }

  return {
    message: copy.errors.checkEmail,
  };
}
