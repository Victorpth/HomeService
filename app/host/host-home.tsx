import Link from "next/link";

import { BookingList } from "@/components/bookings/booking-list";
import { surfaceClassName, textLinkClassName } from "@/components/styles";
import { requireRole } from "@/lib/auth";
import { bookingPageSize, readBookingRows } from "@/lib/bookings";
import { cuisineLabel, isCuisineOrigin } from "@/lib/cook-application";
import { readPage } from "@/lib/cook-profile";
import { createClient } from "@/lib/supabase/server";

export async function HostHome({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const result = await requireRole("host");

  if (result.status !== "ok") {
    return null;
  }

  const page = readPage((await searchParams).page);
  const supabase = await createClient();
  const [bookingsResult, cooksResult] = await Promise.all([
    supabase.rpc("my_bookings", {
      side: "host",
      page_limit: bookingPageSize,
      page_offset: (page - 1) * bookingPageSize,
    }),
    supabase
      .from("cooks")
      .select("id, full_name, cuisine_origin, zone")
      .order("full_name")
      .limit(20),
  ]);
  const bookings = readBookingRows(bookingsResult.data);

  if (bookingsResult.error || !bookings || cooksResult.error) {
    return <p>We could not load your bookings.</p>;
  }

  const cooks = (cooksResult.data ?? []).flatMap((cook) => {
    if (
      typeof cook.id !== "string" ||
      typeof cook.full_name !== "string" ||
      typeof cook.zone !== "string"
    ) {
      return [];
    }

    const cuisine = isCuisineOrigin(cook.cuisine_origin)
      ? cuisineLabel(cook.cuisine_origin)
      : "Home cooking";

    return [{ id: cook.id, name: cook.full_name, zone: cook.zone, cuisine }];
  });

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold text-navy">Your bookings</h2>
          <p className="text-sm text-muted">Request, pay, then review the meal.</p>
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
        <h2 className="text-xl font-semibold text-navy">Request a cook</h2>
        {cooks.length === 0 ? (
          <p>No cooks are available yet.</p>
        ) : (
          <ul className="grid gap-3">
            {cooks.map((cook) => (
              <li key={cook.id} className={`${surfaceClassName} flex items-center justify-between gap-4 p-5`}>
                <div className="flex flex-col gap-1">
                  <p className="font-semibold text-navy">{cook.name}</p>
                  <p className="text-sm text-muted">
                    {cook.cuisine} · {cook.zone}
                  </p>
                </div>
                <Link href={`/cooks/${cook.id}`} className={`text-sm ${textLinkClassName}`}>
                  Request
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
