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
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="All time" count={summary.allCount} net={summary.allNet} />
        <Stat label="This month" count={summary.monthCount} net={summary.monthNet} />
        <Stat label="This week" count={summary.weekCount} net={summary.weekNet} />
      </div>
      <div className={`${surfaceClassName} p-5 sm:p-6`}>
        <EarningsChart weeks={summary.weeks} />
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

function Stat({ label, count, net }: { label: string; count: number; net: number }) {
  return (
    <div className={`${surfaceClassName} flex flex-col gap-2 p-5`}>
      <p className="text-sm text-muted">{label}</p>
      <p className="text-3xl font-semibold tracking-tight text-navy">{mealCount(count)}</p>
      <p className="text-sm font-medium text-copper">{net} EUR kept</p>
    </div>
  );
}
