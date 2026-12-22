import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export async function notifyApplicationDecision(
  userId: string,
  kind: "cook_approved" | "cook_rejected" | "admin_approved" | "admin_rejected",
  body: string,
) {
  const admin = createAdminClient();
  await admin.from("notifications").insert({
    user_id: userId,
    kind,
    body,
  });
}
