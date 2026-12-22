import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { markAllNotificationsRead, markNotificationRead } from "@/app/notifications/actions";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { primaryButtonClassName, secondaryButtonClassName, surfaceClassName, textLinkClassName } from "@/components/styles";
import { getLiveAccount } from "@/lib/auth";
import { formatWhen } from "@/lib/bookings";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import {
  notificationPageSize,
  notificationText,
  readNotificationPage,
  readNotifications,
} from "@/lib/notifications";

export const metadata = {
  title: "Notifications",
};

export default function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  return (
    <PageMain width="3xl">
      <Suspense fallback={<LoadingText />}>
        <NotificationsBody searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}

async function NotificationsBody({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const account = await getLiveAccount();
  if (account.status !== "ok") {
    redirect("/login");
  }

  const locale = await getLocale();
  const copy = getCopy(locale);
  const page = readNotificationPage((await searchParams).page);
  const notices = await readNotifications(page);

  if (!notices) {
    return <p>{copy.couldNotLoadNotifications}</p>;
  }

  const hasNext = page * notificationPageSize < notices.total;

  return (
    <>
      <PageHeader title={copy.notifications} description={copy.notificationsBody} />
      {notices.unread > 0 ? (
        <form action={markAllNotificationsRead}>
          <button type="submit" className={secondaryButtonClassName}>
            {copy.markAllRead}
          </button>
        </form>
      ) : null}
      {notices.rows.length === 0 ? (
        <p>{page === 1 ? copy.noNotifications : copy.noNotificationsPage}</p>
      ) : (
        <ul className="grid gap-3">
          {notices.rows.map((row) => (
            <li key={row.id} className={`flex flex-col gap-3 ${surfaceClassName} p-5`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="font-medium text-navy">{notificationText(copy, row.kind, account.profile.role)}</p>
                {row.readAt ? null : (
                  <span className="rounded-full bg-copper/15 px-3 py-1 text-xs font-medium text-copper">
                    {copy.unread}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted">{formatWhen(row.createdAt, locale)}</p>
              {row.readAt ? null : (
                <form action={markNotificationRead}>
                  <input type="hidden" name="id" value={row.id} />
                  <button type="submit" className={primaryButtonClassName}>
                    {copy.markRead}
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
      {page > 1 || hasNext ? (
        <div className="flex gap-4 text-sm">
          {page > 1 ? (
            <Link href={page === 2 ? "/notifications" : `/notifications?page=${page - 1}`} className={textLinkClassName}>
              {copy.previous}
            </Link>
          ) : null}
          {hasNext ? (
            <Link href={`/notifications?page=${page + 1}`} className={textLinkClassName}>
              {copy.next}
            </Link>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
