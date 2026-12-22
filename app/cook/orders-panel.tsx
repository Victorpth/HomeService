import { BookingList } from "@/components/bookings/booking-list";
import { EarningsChart } from "@/components/cook/earnings-chart";
import { KpiCard } from "@/components/kpis/kpi-card";
import { requireRole } from "@/lib/auth";
import {
  bookingPageSize,
  readBookingRows,
  readOrderSummary,
} from "@/lib/bookings";
import { readPage } from "@/lib/cook-profile";
import { fill } from "@/lib/i18n/config";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { createClient } from "@/lib/supabase/server";

export async function OrdersPanel({
  searchParams,
}: {
  searchParams: Promise<{ orders?: string | string[] }>;
}) {
  const result = await requireRole("cook");

  if (result.status !== "ok") {
    return null;
  }

  const supabase = await createClient();
  const { data: cook } = await supabase
    .from("cooks")
    .select("id")
    .eq("id", result.profile.id)
    .maybeSingle();

  if (!cook) {
    return null;
  }

  const copy = getCopy(await getLocale());
  const page = readPage((await searchParams).orders);
  const [summaryResult, bookingsResult] = await Promise.all([
    supabase.rpc("cook_order_summary"),
    supabase.rpc("my_bookings", {
      side: "cook",
      page_limit: bookingPageSize,
      page_offset: (page - 1) * bookingPageSize,
    }),
  ]);
  const summary = readOrderSummary(summaryResult.data);
  const bookings = readBookingRows(bookingsResult.data);

  if (summaryResult.error || bookingsResult.error || !summary || !bookings) {
    return <p>{copy.couldNotLoadOrders}</p>;
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-navy">{copy.yourOrders}</h2>
        <p className="text-sm text-muted">{copy.ordersBody}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard
          featured
          label={copy.allTime}
          value={summary.allCount === 1 ? copy.mealOne : fill(copy.mealMany, { count: summary.allCount })}
          hint={fill(copy.keptEur, { amount: summary.allNet })}
        />
        <KpiCard
          label={copy.thisMonth}
          value={summary.monthCount === 1 ? copy.mealOne : fill(copy.mealMany, { count: summary.monthCount })}
          hint={fill(copy.keptEur, { amount: summary.monthNet })}
        />
        <KpiCard
          label={copy.thisWeek}
          value={summary.weekCount === 1 ? copy.mealOne : fill(copy.mealMany, { count: summary.weekCount })}
          hint={fill(copy.keptEur, { amount: summary.weekNet })}
        />
      </div>
      <EarningsChart weeks={summary.weeks} />
      <div className="flex flex-col gap-3">
        <h3 className="text-lg font-semibold text-navy">{copy.bookings}</h3>
        <BookingList
          side="cook"
          rows={bookings.rows}
          total={bookings.total}
          page={page}
          pageParam="orders"
        />
      </div>
    </section>
  );
}
