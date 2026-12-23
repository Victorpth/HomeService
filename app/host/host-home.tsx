import Link from "next/link";
import { connection } from "next/server";

import { BookingList } from "@/components/bookings/booking-list";
import { HostKpiPanel } from "@/components/kpis/host-kpis";
import { surfaceClassName, textLinkClassName } from "@/components/styles";
import { requireRole } from "@/lib/auth";
import { bookingPageSize, readBookingRows } from "@/lib/bookings";
import { dateKeyInParis } from "@/lib/calendar";
import { isCuisineOrigin, storagePublicUrl } from "@/lib/cook-application";
import { readPage } from "@/lib/cook-profile";
import { cuisineLabelFor, getCopy } from "@/lib/i18n/copy";
import { getPriceView } from "@/lib/price-view";
import { displayForFour } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";

export async function HostHome({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  await connection();
  const result = await requireRole("host");

  if (result.status !== "ok") {
    return null;
  }

  const { locale, currency, rate } = await getPriceView();
  const copy = getCopy(locale);
  const page = readPage((await searchParams).page);
  const supabase = await createClient();
  const [bookingsResult, cooksResult, kpiResult] = await Promise.all([
    supabase.rpc("my_bookings", {
      side: "host",
      page_limit: bookingPageSize,
      page_offset: (page - 1) * bookingPageSize,
    }),
    supabase
      .from("cooks")
      .select("id, full_name, cuisine_origin, zone, base_price_eur, photo_paths")
      .order("full_name")
      .limit(20),
    supabase.from("bookings").select("status, total_eur, starts_at").eq("host_id", result.profile.id),
  ]);
  const bookings = readBookingRows(bookingsResult.data);

  if (bookingsResult.error || !bookings || cooksResult.error || kpiResult.error) {
    return <p>{copy.couldNotLoadBookings}</p>;
  }

  const kpiRows = (kpiResult.data ?? []).flatMap((row) => {
    if (
      typeof row.status !== "string" ||
      typeof row.total_eur !== "number" ||
      typeof row.starts_at !== "string"
    ) {
      return [];
    }

    return [{ status: row.status, total_eur: row.total_eur, starts_at: row.starts_at }];
  });

  const cooks = (cooksResult.data ?? []).flatMap((cook) => {
    if (
      typeof cook.id !== "string" ||
      typeof cook.full_name !== "string" ||
      typeof cook.zone !== "string"
    ) {
      return [];
    }

    const cuisine = isCuisineOrigin(cook.cuisine_origin)
      ? cuisineLabelFor(copy, cook.cuisine_origin)
      : copy.homeCooking;

    const photoPath = Array.isArray(cook.photo_paths) ? cook.photo_paths[0] : null;
    const photo = typeof photoPath === "string" ? storagePublicUrl("cook-photos", photoPath) : null;
    const price = typeof cook.base_price_eur === "number" ? cook.base_price_eur : null;

    return [{ id: cook.id, name: cook.full_name, zone: cook.zone, cuisine, photo, price }];
  });

  return (
    <div className="flex flex-col gap-10">
      <HostKpiPanel rows={kpiRows} today={dateKeyInParis()} />
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold text-navy">{copy.yourBookings}</h2>
          <p className="text-sm text-muted">{copy.bookingFlow}</p>
        </div>
        <BookingList
          side="host"
          rows={bookings.rows}
          total={bookings.total}
          page={page}
          pageParam="page"
        />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-navy">{copy.requestACook}</h2>
        {cooks.length === 0 ? (
          <p>{copy.noCooksYet}</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {cooks.map((cook) => (
              <li key={cook.id}>
                <Link
                  href={`/cooks/${cook.id}`}
                  className={`${surfaceClassName} flex h-full items-center gap-4 p-4`}
                >
                  {cook.photo ? (
                    <img
                      src={cook.photo}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-navy text-lg font-semibold text-paper">
                      {cook.name.slice(0, 1)}
                    </span>
                  )}
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="font-semibold text-navy">{cook.name}</span>
                    <span className="text-sm text-muted">
                      {cook.cuisine} · {cook.zone}
                    </span>
                    {cook.price ? (
                      <span className="text-sm font-medium text-copper">{displayForFour(cook.price, currency, rate, locale)}</span>
                    ) : null}
                  </span>
                  <span className={`shrink-0 text-sm ${textLinkClassName}`}>{copy.request}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
