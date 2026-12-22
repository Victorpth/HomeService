import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import { isLocale, localeCookie, type Locale } from "@/lib/i18n/config";

export const getLocale = cache(async (): Promise<Locale> => {
  const value = (await cookies()).get(localeCookie)?.value;
  return isLocale(value) ? value : "en";
});
