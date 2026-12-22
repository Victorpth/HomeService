"use server";

import { refresh } from "next/cache";

import { getLiveAccount } from "@/lib/auth";
import { isUuid } from "@/lib/cook-profile";
import { createClient } from "@/lib/supabase/server";

export async function markNotificationRead(formData: FormData) {
  const account = await getLiveAccount();
  if (account.status !== "ok") {
    return;
  }

  const id = formData.get("id");
  if (typeof id !== "string" || !isUuid(id)) {
    return;
  }

  const supabase = await createClient();
  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", account.profile.id)
    .is("read_at", null);

  refresh();
}

export async function markAllNotificationsRead() {
  const account = await getLiveAccount();
  if (account.status !== "ok") {
    return;
  }

  const supabase = await createClient();
  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", account.profile.id)
    .is("read_at", null);

  refresh();
}
