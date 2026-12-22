"use server";

import { cookies, headers } from "next/headers";

import { serverCopy } from "@/lib/i18n/server-copy";
import { createClient } from "@/lib/supabase/server";
import { readText } from "@/lib/validation";

export type ForgotPasswordState = {
  message?: string;
  fieldErrors?: { email?: string };
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function requestPasswordReset(
  _state: ForgotPasswordState | null,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const copy = await serverCopy();
  const email = readText(formData, "email").trim().toLowerCase();

  if (!emailPattern.test(email)) {
    return { fieldErrors: { email: copy.errors.email } };
  }

  const headerStore = await headers();
  const origin = headerStore.get("origin") ?? "http://localhost:3002";
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/confirm`,
  });

  const jar = await cookies();
  jar.set("hs_recovery", "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    path: "/",
    maxAge: 60 * 60,
  });

  if (error?.code === "over_email_send_rate_limit") {
    return { message: copy.errors.emailRate };
  }

  return { message: copy.resetEmailSent };
}
