"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";

import { isLocale, localeCookie } from "@/lib/i18n/config";

export async function setLocale(locale: string) {
  if (!isLocale(locale)) {
    return;
  }

  (await cookies()).set(localeCookie, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  refresh();
}
