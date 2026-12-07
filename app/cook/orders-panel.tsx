import { BookingList } from "@/components/bookings/booking-list";
import { EarningsChart } from "@/components/cook/earnings-chart";
import { surfaceClassName } from "@/components/styles";
import { requireRole } from "@/lib/auth";
import {
  bookingPageSize,
  mealCount,
  readBookingRows,
  readOrderSummary,
} from "@/lib/bookings";
import { readPage } from "@/lib/cook-profile";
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
    return <p>We could not load your orders.</p>;
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-navy">Your orders</h2>
        <p className="text-sm text-muted">Finished meals, and what you keep after the 15% commission.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="grid gap-3 sm:grid-cols-3 lg:col-span-2 lg:grid-cols-1">
          <Stat label="All time" count={summary.allCount} net={summary.allNet} featured />
          <Stat label="This month" count={summary.monthCount} net={summary.monthNet} />
          <Stat label="This week" count={summary.weekCount} net={summary.weekNet} />
        </div>
        <div className={`${surfaceClassName} p-5 sm:p-6 lg:col-span-3`}>
          <EarningsChart weeks={summary.weeks} />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="text-lg font-semibold text-navy">Bookings</h3>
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
}: {
  label: string;
  count: number;
  net: number;
  featured?: boolean;
}) {
  return (
    <div
      className={`${featured ? "bg-navy text-paper" : surfaceClassName} flex flex-col gap-1 rounded-2xl p-5`}
    >
      <p className={`text-sm ${featured ? "text-paper/70" : "text-muted"}`}>{label}</p>
      <p className={`text-3xl font-semibold tracking-tight ${featured ? "text-paper" : "text-navy"}`}>
        {mealCount(count)}
      </p>
      <p className={`text-sm font-medium ${featured ? "text-copper" : "text-copper"}`}>{net} EUR kept</p>
    </div>
  );
}
