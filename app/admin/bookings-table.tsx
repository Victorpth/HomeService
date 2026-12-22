import Link from "next/link";

import {
  bookingColumns,
  bookingQuery,
  bookingSorts,
  readAdminBookingFilters,
  readAdminBookings,
  type AdminBookingFilters,
  type BookingColumn,
} from "@/lib/admin-bookings";
import { bookingPageSize, formatWhen, type BookingStatus } from "@/lib/bookings";
import { requireRole } from "@/lib/auth";
import { cuisineLabelFor, getCopy, type Copy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { localizedText } from "@/lib/localized-text";
import { euroLabel } from "@/lib/pricing";
import { fieldClassName, primaryButtonClassName, secondaryButtonClassName, surfaceClassName, textLinkClassName } from "@/components/styles";

const statuses: BookingStatus[] = [
  "requested",
  "accepted",
  "paid",
  "fulfilled",
  "finished",
  "declined",
  "cancelled",
];

export async function BookingsTable({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    status?: string | string[];
    sort?: string | string[];
    cols?: string | string[];
    book?: string | string[];
  }>;
}) {
  const result = await requireRole("admin");
  if (result.status !== "ok") {
    return null;
  }

  const locale = await getLocale();
  const copy = getCopy(locale);
  const filters = readAdminBookingFilters(await searchParams);
  const page = await readAdminBookings(filters);

  if (!page) {
    return <p>{copy.couldNotLoadBookingsAdmin}</p>;
  }

  const hasNext = filters.page * bookingPageSize < page.total;
  const exportQuery = bookingQuery({ ...filters, page: 1 });
  const exportHref = exportQuery ? `/admin/bookings.csv?${exportQuery}` : "/admin/bookings.csv";

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-navy">{copy.bookingsTableTitle}</h2>
        <p className="text-sm text-muted">{copy.bookingsTableBody}</p>
      </div>
      <form className={`flex flex-col gap-4 ${surfaceClassName} p-5`} method="get">
        <div className="grid gap-3 md:grid-cols-3">
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="q">
            {copy.searchBookings}
            <input
              id="q"
              name="q"
              defaultValue={filters.q}
              placeholder={copy.searchBookingsPlaceholder}
              className={fieldClassName}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="status">
            {copy.bookingStatus}
            <select id="status" name="status" defaultValue={filters.status} className={fieldClassName}>
              <option value="all">{copy.allStatuses}</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {statusLabel(copy, status)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="sort">
            {copy.sortBy}
            <select id="sort" name="sort" defaultValue={filters.sort} className={fieldClassName}>
              {bookingSorts.map((sort) => (
                <option key={sort} value={sort}>
                  {sortLabel(copy, sort)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm text-ink">{copy.columns}</legend>
          <div className="flex flex-wrap gap-3">
            {bookingColumns.map((column) => (
              <label key={column} className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  name="cols"
                  value={column}
                  defaultChecked={filters.columns.includes(column)}
                />
                {columnLabel(copy, column)}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className={primaryButtonClassName}>
            {copy.showBookings}
          </button>
          <a href={exportHref} className={secondaryButtonClassName}>
            {copy.exportCsv}
          </a>
        </div>
      </form>
      {page.rows.length === 0 ? (
        <p>{filters.page === 1 ? copy.noBookingsAdmin : copy.noBookingsAdminPage}</p>
      ) : (
        <div className={`overflow-x-auto ${surfaceClassName}`}>
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-navy/10 text-muted">
              <tr>
                {filters.columns.map((column) => (
                  <th key={column} className="px-4 py-3 font-medium">
                    {columnLabel(copy, column)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {page.rows.map((row) => (
                <tr key={row.id} className="border-b border-navy/5 last:border-0">
                  {filters.columns.map((column) => (
                    <td key={column} className="px-4 py-3 text-ink">
                      {cellValue(copy, locale, column, row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {filters.page > 1 || hasNext ? (
        <div className="flex gap-4 text-sm">
          {filters.page > 1 ? (
            <Link href={pageHref(filters, filters.page - 1)} className={textLinkClassName}>
              {copy.previous}
            </Link>
          ) : null}
          {hasNext ? (
            <Link href={pageHref(filters, filters.page + 1)} className={textLinkClassName}>
              {copy.next}
            </Link>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function pageHref(filters: AdminBookingFilters, page: number) {
  const query = bookingQuery(filters, page);
  return query ? `/admin?${query}` : "/admin";
}

function cellValue(
  copy: Copy,
  locale: string,
  column: BookingColumn,
  row: {
    createdAt: string;
    startsAt: string;
    hostName: string;
    cookName: string;
    dishName: string;
    dishNameZh: string | null;
    city: string;
    cuisine: string;
    status: BookingStatus;
    guests: number;
    totalEur: number;
    commissionEur: number;
  },
) {
  if (column === "created") return formatWhen(row.createdAt, locale);
  if (column === "meal") return formatWhen(row.startsAt, locale);
  if (column === "host") return row.hostName;
  if (column === "cook") return row.cookName;
  if (column === "dish") return localizedText(locale === "zh" ? "zh" : "en", row.dishName, row.dishNameZh);
  if (column === "city") return row.city;
  if (column === "cuisine") return cuisineLabelFor(copy, row.cuisine);
  if (column === "status") return statusLabel(copy, row.status);
  if (column === "guests") return String(row.guests);
  if (column === "total") return euroLabel(row.totalEur, locale);
  return euroLabel(row.commissionEur, locale);
}

export function statusLabel(copy: Copy, status: BookingStatus) {
  if (status === "requested") return copy.statusRequested;
  if (status === "accepted") return copy.statusAccepted;
  if (status === "paid") return copy.statusPaid;
  if (status === "fulfilled") return copy.statusFulfilled;
  if (status === "finished") return copy.statusFinished;
  if (status === "declined") return copy.statusDeclined;
  return copy.statusCancelled;
}

function sortLabel(copy: Copy, sort: (typeof bookingSorts)[number]) {
  if (sort === "created_asc") return copy.sortOldest;
  if (sort === "meal_desc") return copy.sortMealNewest;
  if (sort === "meal_asc") return copy.sortMealOldest;
  if (sort === "total_desc") return copy.sortAmountHigh;
  if (sort === "total_asc") return copy.sortAmountLow;
  return copy.sortNewest;
}

function columnLabel(copy: Copy, column: BookingColumn) {
  if (column === "created") return copy.bookingCreated;
  if (column === "meal") return copy.bookingDate;
  if (column === "host") return copy.roleHost;
  if (column === "cook") return copy.roleCook;
  if (column === "dish") return copy.dish;
  if (column === "city") return copy.city;
  if (column === "cuisine") return copy.cuisine;
  if (column === "status") return copy.bookingStatus;
  if (column === "guests") return copy.guests;
  if (column === "total") return copy.bookingTotal;
  return copy.bookingCommission;
}
