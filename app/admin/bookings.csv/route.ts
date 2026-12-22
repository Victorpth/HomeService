import { requireRole } from "@/lib/auth";
import {
  readAdminBookingFilters,
  readAdminBookingsForExport,
  type BookingColumn,
} from "@/lib/admin-bookings";
import { formatWhen } from "@/lib/bookings";
import { cuisineLabelFor, getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { localizedText } from "@/lib/localized-text";
import { statusLabel } from "@/app/admin/bookings-table";

export async function GET(request: Request) {
  const result = await requireRole("admin");
  if (result.status !== "ok") {
    return new Response("Not allowed", { status: 403 });
  }

  const locale = await getLocale();
  const copy = getCopy(locale);
  const url = new URL(request.url);
  const filters = readAdminBookingFilters({
    q: url.searchParams.get("q") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
    sort: url.searchParams.get("sort") ?? undefined,
    cols: url.searchParams.getAll("cols"),
  });
  const page = await readAdminBookingsForExport(filters);

  if (!page) {
    return new Response("Could not export bookings", { status: 500 });
  }

  const header = filters.columns.map((column) => csvCell(columnLabel(copy, column)));
  const lines = [
    header.join(","),
    ...page.rows.map((row) =>
      filters.columns
        .map((column) => csvCell(cellValue(copy, locale, column, row)))
        .join(","),
    ),
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="homeservice-bookings.csv"',
    },
  });
}

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

function cellValue(
  copy: ReturnType<typeof getCopy>,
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
    status: Parameters<typeof statusLabel>[1];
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
  if (column === "total") return String(row.totalEur);
  return String(row.commissionEur);
}

function columnLabel(copy: ReturnType<typeof getCopy>, column: BookingColumn) {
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
