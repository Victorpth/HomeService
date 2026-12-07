"use server";

import { refresh } from "next/cache";

import { getLiveAccount } from "@/lib/auth";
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
  const account = await requireAdmin();
  if (typeof account === "string") {
    return { message: account };
  }

  const catalogKey = String(formData.get("catalogKey") ?? "").trim();
  const targetId = formData.get("targetId");
  const decision = formData.get("decision");
  const reason = String(formData.get("reason") ?? "").trim();

  if (catalogKey) {
    if (!/^[a-z0-9-]{2,40}$/.test(catalogKey)) {
      return { message: "Could not update this account. Try again." };
    }

    if (decision !== "suspend" && decision !== "restore") {
      return { message: "Could not update this account. Try again." };
    }

    if (decision === "suspend" && (reason.length < 2 || reason.length > 240)) {
      return { message: "Say why you are suspending this account." };
    }

    const supabase = await createClient();
    const { error } = await supabase.rpc("set_catalog_suspended", {
      sample_key: catalogKey,
      should_suspend: decision === "suspend",
      reason,
    });

    if (error) {
      return { message: friendly(error.message) };
    }

    refresh();
    return {};
  }

  if (typeof targetId !== "string" || !uuidPattern.test(targetId)) {
    return { message: "Could not update this account. Try again." };
  }

  if (decision !== "suspend" && decision !== "restore") {
    return { message: "Could not update this account. Try again." };
  }

  if (decision === "suspend" && (reason.length < 2 || reason.length > 240)) {
    return { message: "Say why you are suspending this account." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_account_suspended", {
    target_id: targetId,
    should_suspend: decision === "suspend",
    reason,
  });

  if (error) {
    return { message: friendly(error.message) };
  }

  refresh();
  return {};
}

export async function setReviewHidden(
  _state: ModerationState | null,
  formData: FormData,
): Promise<ModerationState> {
  const account = await requireAdmin();
  if (typeof account === "string") {
    return { message: account };
  }

  const reviewId = formData.get("reviewId");
  const decision = formData.get("decision");

  if (typeof reviewId !== "string" || !uuidPattern.test(reviewId)) {
    return { message: "Could not update this review. Try again." };
  }

  if (decision !== "hide" && decision !== "show") {
    return { message: "Could not update this review. Try again." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_review_hidden", {
    review_id: reviewId,
    should_hide: decision === "hide",
  });

  if (error) {
    return { message: friendly(error.message) };
  }

  refresh();
  return {};
}

async function requireAdmin() {
  const account = await getLiveAccount();
  if (account.status !== "ok" || account.profile.role !== "admin") {
    return "We could not find your profile.";
  }

  return account;
}

function friendly(message: string) {
  if (message.includes("say why")) {
    return "Say why you are suspending this account.";
  }

  if (message.includes("host or a cook") || message.includes("homepage")) {
    return "Choose a cook from the homepage.";
  }

  if (message.includes("no longer available")) {
    return "This review is no longer available.";
  }

  return "Could not save this change. Try again.";
}
