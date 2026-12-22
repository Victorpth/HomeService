"use client";

import { createBrowserSupabase } from "@/lib/supabase/browser";
import { getCopy } from "@/lib/i18n/copy";
import { imageExtension, photoMaxBytes } from "@/lib/validation";

function clientCopy() {
  const zh = document.cookie.split(";").some((part) => part.trim() === "hs_locale=zh");
  return getCopy(zh ? "zh" : "en");
}

export async function uploadPublicPhoto(
  file: File,
  bucket: "cook-photos" | "dish-photos",
) {
  const extension = imageExtension(file.type);

  if (!extension || file.size > photoMaxBytes) {
    throw new Error(clientCopy().errors.photoTypeOne);
  }

  const supabase = createBrowserSupabase();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;

  if (error || typeof userId !== "string") {
    throw new Error(clientCopy().errors.signInPhoto);
  }

  const path = `${userId}/${crypto.randomUUID()}/photo.${extension}`;
  const uploaded = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });

  if (uploaded.error) {
    throw new Error(clientCopy().errors.uploadPhoto);
  }

  return path;
}
