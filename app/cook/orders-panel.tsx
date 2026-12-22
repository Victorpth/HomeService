import { BookingList } from "@/components/bookings/booking-list";
import { EarningsChart } from "@/components/cook/earnings-chart";
import { surfaceClassName } from "@/components/styles";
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
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="grid gap-3 sm:grid-cols-3 lg:col-span-2 lg:grid-cols-1">
          <Stat label={copy.allTime} count={summary.allCount} net={summary.allNet} featured copy={copy} />
          <Stat label={copy.thisMonth} count={summary.monthCount} net={summary.monthNet} copy={copy} />
          <Stat label={copy.thisWeek} count={summary.weekCount} net={summary.weekNet} copy={copy} />
        </div>
        <div className={`${surfaceClassName} p-5 sm:p-6 lg:col-span-3`}>
          <EarningsChart weeks={summary.weeks} />
        </div>
      </div>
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

function Stat({
  label,
  count,
  net,
  featured = false,
  copy,
}: {
  label: string;
  count: number;
  net: number;
  featured?: boolean;
  copy: ReturnType<typeof getCopy>;
}) {
  return (
    <div
      className={`${featured ? "bg-navy text-paper" : surfaceClassName} flex flex-col gap-1 rounded-2xl p-5`}
    >
      <p className={`text-sm ${featured ? "text-paper/70" : "text-muted"}`}>{label}</p>
      <p className={`text-3xl font-semibold tracking-tight ${featured ? "text-paper" : "text-navy"}`}>
        {count === 1 ? copy.mealOne : fill(copy.mealMany, { count })}
      </p>
      <p className={`text-sm font-medium ${featured ? "text-copper" : "text-copper"}`}>
        {fill(copy.keptEur, { amount: net })}
      </p>
    </div>
  );
}
