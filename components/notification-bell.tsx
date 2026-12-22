import Link from "next/link";

import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { readUnreadNotificationCount } from "@/lib/notifications";

export async function NotificationBell() {
  const [copy, unread] = await Promise.all([getLocale().then(getCopy), readUnreadNotificationCount()]);
  const label = unread > 0 ? `${copy.notifications} (${unread})` : copy.notifications;

  return (
    <Link
      href="/notifications"
      className="inline-flex min-h-11 items-center border-b-2 border-transparent px-3 text-xs font-medium tracking-[0.14em] uppercase text-paper/75 transition-colors hover:border-paper/40 hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper"
    >
      {label}
    </Link>
  );
}
