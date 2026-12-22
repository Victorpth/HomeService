import "server-only";

import { cache } from "react";

import { getProfile } from "@/lib/auth";
import { isApplicationStatus } from "@/lib/cook-application";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { createClient } from "@/lib/supabase/server";

export type AccountLink = {
  href: string;
  label: string;
};

export const getAccountLinks = cache(async (): Promise<AccountLink[]> => {
  const [profile, locale] = await Promise.all([getProfile(), getLocale()]);
  const copy = getCopy(locale);

  if (!profile) {
    return [
      { href: "/signup?as=host", label: copy.joinHost },
      { href: "/signup?as=cook", label: copy.joinCook },
      { href: "/login", label: copy.logIn },
    ];
  }

  if (profile.role === "host") {
    return [
      { href: "/host", label: copy.myPage },
      { href: "/apply", label: await hostApplicationLabel(profile.id, copy) },
      { href: "/apply-admin", label: await adminApplicationLabel(profile.id, copy) },
    ];
  }

  if (profile.role === "cook") {
    const supabase = await createClient();
    const { data } = await supabase
      .from("cooks")
      .select("id")
      .eq("id", profile.id)
      .maybeSingle();

    const adminLink = {
      href: "/apply-admin",
      label: await adminApplicationLabel(profile.id, copy),
    };

    if (!data) {
      return [
        { href: "/cook", label: copy.myPage },
        { href: "/apply", label: copy.application },
        adminLink,
      ];
    }

    return [{ href: "/cook", label: copy.myPage }, adminLink];
  }

  return [{ href: "/admin", label: copy.admin }];
});

async function hostApplicationLabel(userId: string, copy: ReturnType<typeof getCopy>) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cook_applications")
    .select("status")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const status = data?.status;

  if (error || !isApplicationStatus(status)) {
    return copy.becomeCook;
  }

  if (status === "pending") {
    return copy.pending;
  }

  if (status === "approved") {
    return copy.approved;
  }

  return copy.rejected;
}

async function adminApplicationLabel(userId: string, copy: ReturnType<typeof getCopy>) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("admin_applications")
    .select("status")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const status = data?.status;

  if (error || !isApplicationStatus(status)) {
    return copy.becomeAdmin;
  }

  if (status === "pending") {
    return copy.adminPending;
  }

  if (status === "approved") {
    return copy.adminApproved;
  }

  return copy.becomeAdmin;
}
