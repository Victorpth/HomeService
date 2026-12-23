import Link from "next/link";

import { BookingActions } from "@/components/bookings/booking-actions";
import { surfaceClassName, textLinkClassName } from "@/components/styles";
import {
  bookingPageSize,
  formatWhen,
  type BookingRow,
  type BookingService,
  type BookingStatus,
} from "@/lib/bookings";
import { CurrencySwitch } from "@/components/currency-switch";
import { FxNote } from "@/components/fx-note";
import { fill } from "@/lib/i18n/config";
import { getCopy, type Copy } from "@/lib/i18n/copy";
import { localizedText } from "@/lib/localized-text";
import { getPriceView } from "@/lib/price-view";
import { displayAmount } from "@/lib/pricing";

export async function BookingList({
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
  const { locale, currency, rate } = await getPriceView();
  const copy = getCopy(locale);
  const hasNext = page * bookingPageSize < total;

  if (rows.length === 0) {
    return <p>{page === 1 ? copy.noBookings : copy.noBookingsPage}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-end gap-2">
        <CurrencySwitch tone="price" />
        <FxNote />
      </div>
      {rows.map((booking) => {
        const step = stepIndex(booking.status);
        return (
          <article key={booking.id} className={`flex flex-col gap-4 ${surfaceClassName} p-5`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <h3 className="text-lg font-semibold text-navy">
                  {localizedText(locale, booking.dishName, booking.dishNameZh)}
                </h3>
                <p className="text-sm text-muted">
                  {side === "host" ? booking.otherName : fill(copy.hostPrefix, { name: booking.otherName })}
                </p>
              </div>
              <p className="rounded-full bg-navy px-3 py-1 text-xs font-medium text-paper">
                {statusLabel(copy, booking.status)}
              </p>
            </div>
            {step >= 0 ? <StepRail active={step} copy={copy} /> : null}
            <div className="grid gap-2 rounded-xl bg-navy/5 px-4 py-3 text-sm text-ink sm:grid-cols-2">
              <p>{formatWhen(booking.startsAt, locale)}</p>
              <p>
                {fill(copy.guestsService, {
                  count: booking.guests,
                  service: serviceLabel(copy, booking.service),
                })}
              </p>
              <p className="sm:col-span-2">{booking.address}</p>
            </div>
            {booking.note ? <p className="text-sm text-muted">{booking.note}</p> : null}
            <p className="text-sm font-medium text-navy">
              {side === "cook"
                ? fill(copy.youKeep, {
                    net: displayAmount(booking.netEur, currency, rate, locale),
                    total: displayAmount(booking.totalEur, currency, rate, locale),
                  })
                : fill(copy.totalEur, { price: displayAmount(booking.totalEur, currency, rate, locale) })}
            </p>
            <BookingActions booking={booking} side={side} />
          </article>
        );
      })}
      {page > 1 || hasNext ? (
        <div className="flex gap-4 text-sm">
          {page > 1 ? (
            <Link href={pageHref(pageParam, page - 1)} className={textLinkClassName}>
              {copy.previous}
            </Link>
          ) : null}
          {hasNext ? (
            <Link href={pageHref(pageParam, page + 1)} className={textLinkClassName}>
              {copy.next}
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

function stepIndex(status: BookingRow["status"]) {
  if (status === "requested") return 0;
  if (status === "accepted") return 1;
  if (status === "paid" || status === "fulfilled") return 2;
  if (status === "finished") return 3;
  return -1;
}

function StepRail({ active, copy }: { active: number; copy: Copy }) {
  const steps = [copy.stepRequest, copy.stepAccepted, copy.stepPaid, copy.stepReview];

  return (
    <ol className="grid grid-cols-4 gap-2">
      {steps.map((label, index) => {
        const reached = index <= active;
        return (
          <li key={label} className="flex flex-col gap-2">
            <span className={`h-1.5 rounded-full ${reached ? "bg-copper" : "bg-navy/10"}`} />
            <span className={`text-xs ${reached ? "font-medium text-navy" : "text-muted"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function statusLabel(copy: Copy, status: BookingStatus) {
  if (status === "requested") return copy.statusRequested;
  if (status === "accepted") return copy.statusAccepted;
  if (status === "paid") return copy.statusPaid;
  if (status === "fulfilled") return copy.statusFulfilled;
  if (status === "finished") return copy.statusFinished;
  if (status === "declined") return copy.statusDeclined;
  return copy.statusCancelled;
}

function serviceLabel(copy: Copy, service: BookingService) {
  return service === "cooking_and_groceries" ? copy.cookingGroceries : copy.cookingOnly;
}
