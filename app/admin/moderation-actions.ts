"use server";

import { refresh } from "next/cache";

import { getLiveAccount, isStaff, isSuperAdmin } from "@/lib/auth";
import { serverCopy } from "@/lib/i18n/server-copy";
import { createClient } from "@/lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ModerationState = {
  message?: string;
};

export async function setAccountSuspended(
  _state: ModerationState | null,
  formData: FormData,
): Promise<ModerationState> {
  const copy = await serverCopy();
  const account = await requireAdmin();
  if (typeof account === "string") {
    return { message: account };
  }

  if (!isSuperAdmin(account.profile.role)) {
    return { message: copy.errors.onlySuperAdmin };
  }

  const catalogKey = String(formData.get("catalogKey") ?? "").trim();
  const targetId = formData.get("targetId");
  const decision = formData.get("decision");
  const reason = String(formData.get("reason") ?? "").trim();

  if (catalogKey) {
    if (!/^[a-z0-9-]{2,40}$/.test(catalogKey)) {
      return { message: copy.errors.updateAccount };
    }

    if (decision !== "suspend" && decision !== "restore") {
      return { message: copy.errors.updateAccount };
    }

    if (decision === "suspend" && (reason.length < 2 || reason.length > 240)) {
      return { message: copy.errors.suspendWhy };
    }

    const supabase = await createClient();
    const { error } = await supabase.rpc("set_catalog_suspended", {
      sample_key: catalogKey,
      should_suspend: decision === "suspend",
      reason,
    });

    if (error) {
      return { message: friendly(error.message, copy, true) };
    }

    refresh();
    return {};
  }

  if (typeof targetId !== "string" || !uuidPattern.test(targetId)) {
    return { message: copy.errors.updateAccount };
  }

  if (decision !== "suspend" && decision !== "restore") {
    return { message: copy.errors.updateAccount };
  }

  if (decision === "suspend" && (reason.length < 2 || reason.length > 240)) {
    return { message: copy.errors.suspendWhy };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_account_suspended", {
    target_id: targetId,
    should_suspend: decision === "suspend",
    reason,
  });

  if (error) {
    return { message: friendly(error.message, copy, true) };
  }

  refresh();
  return {};
}

export async function setReviewHidden(
  _state: ModerationState | null,
  formData: FormData,
): Promise<ModerationState> {
  const copy = await serverCopy();
  const account = await requireAdmin();
  if (typeof account === "string") {
    return { message: account };
  }

  const reviewId = formData.get("reviewId");
  const decision = formData.get("decision");

  if (typeof reviewId !== "string" || !uuidPattern.test(reviewId)) {
    return { message: copy.errors.updateReview };
  }

  if (decision !== "hide" && decision !== "show") {
    return { message: copy.errors.updateReview };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_review_hidden", {
    review_id: reviewId,
    should_hide: decision === "hide",
  });

  if (error) {
    return { message: friendly(error.message, copy) };
  }

  refresh();
  return {};
}

async function requireAdmin() {
  const account = await getLiveAccount();
  if (account.status !== "ok" || !isStaff(account.profile.role)) {
    return (await serverCopy()).missingProfile;
  }

  return account;
}

function friendly(
  message: string,
  copy: Awaited<ReturnType<typeof serverCopy>>,
  suspend = false,
) {
  if (message.includes("say why")) {
    return copy.errors.suspendWhy;
  }

  if (message.includes("host or a cook") || message.includes("homepage")) {
    return copy.errors.chooseHomepageCook;
  }

  if (message.includes("no longer available")) {
    return copy.errors.reviewGone;
  }

  if (suspend && message.includes("not allowed")) {
    return copy.errors.onlySuperAdmin;
  }

  return copy.errors.saveChange;
}
