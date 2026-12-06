import Link from "next/link";

import { BookingActions } from "@/components/bookings/booking-actions";
import { surfaceClassName, textLinkClassName } from "@/components/styles";
import {
  bookingPageSize,
  bookingStatusLabel,
  formatWhen,
  serviceLabel,
  type BookingRow,
} from "@/lib/bookings";

export function BookingList({
  side,
  rows,
  total,
  page,
  pageParam,
}: {
  side: "host" | "cook";
  rows: BookingRow[];
  total: number;
  page: number;
  pageParam: string;
}) {
  const hasNext = page * bookingPageSize < total;

  if (rows.length === 0) {
    return <p>{page === 1 ? "No bookings yet." : "No bookings on this page."}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {rows.map((booking) => (
        <article key={booking.id} className={`flex flex-col gap-3 ${surfaceClassName} p-5`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-semibold text-navy">{booking.dishName}</h3>
              <p className="text-sm text-muted">
                {side === "host" ? booking.otherName : `Host · ${booking.otherName}`}
              </p>
            </div>
            <p className="rounded-full bg-navy/5 px-3 py-1 text-xs font-medium text-navy">
              {bookingStatusLabel(booking.status)}
            </p>
          </div>
          <p className="text-sm text-ink">
            {formatWhen(booking.startsAt)} · {booking.guests} guests · {serviceLabel(booking.service)}
          </p>
          <p className="text-sm text-ink">{booking.address}</p>
          {booking.note ? <p className="text-sm text-muted">{booking.note}</p> : null}
          <p className="text-sm font-medium text-navy">
            {side === "cook"
              ? `You keep ${booking.netEur} EUR of ${booking.totalEur} EUR`
              : `Total ${booking.totalEur} EUR`}
          </p>
          <BookingActions booking={booking} side={side} />
        </article>
      ))}
      {page > 1 || hasNext ? (
        <div className="flex gap-4 text-sm">
          {page > 1 ? (
            <Link href={pageHref(pageParam, page - 1)} className={textLinkClassName}>
              Previous
            </Link>
          ) : null}
          {hasNext ? (
            <Link href={pageHref(pageParam, page + 1)} className={textLinkClassName}>
              Next
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function pageHref(pageParam: string, page: number) {
  if (page <= 1) {
    return pageParam === "orders" ? "/cook" : "/host";
  }

  return pageParam === "orders" ? `/cook?orders=${page}` : `/host?page=${page}`;
}
