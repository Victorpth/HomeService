import "server-only";

import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

export async function serverCopy() {
  return getCopy(await getLocale());
}
