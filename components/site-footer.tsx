import Link from "next/link";

import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

export async function SiteFooter() {
  const copy = getCopy(await getLocale());

  return (
    <footer className="mt-auto border-t border-navy/10">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-8 text-sm text-muted">
        <p>{copy.footer}</p>
        <Link href="/" className="font-medium text-copper hover:underline">
          {copy.home}
        </Link>
      </div>
    </footer>
  );
}
