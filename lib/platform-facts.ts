import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const bookingPageSize = 1000;
const bookingPageLimit = 20;
const countedStatuses = ["requested", "accepted", "paid", "fulfilled", "finished"] as const;

export async function readPlatformFacts() {
  try {
    const supabase = await createClient();
    const [{ data: cooks }, { data: catalog }, finishedMeals] = await Promise.all([
      supabase.from("cooks").select("id, created_at"),
      supabase.from("catalog_cooks").select("sample_key, profile_id"),
      countFinishedMeals(),
    ]);

    const createdAtById = new Map<string, string>();
    for (const row of cooks ?? []) {
      if (typeof row.id === "string" && typeof row.created_at === "string") {
        createdAtById.set(row.id, row.created_at.slice(0, 10));
      }
    }

    for (const row of catalog ?? []) {
      if (typeof row.sample_key !== "string" || typeof row.profile_id !== "string") {
        continue;
      }

      const created = createdAtById.get(row.profile_id);
      if (created) {
        createdAtById.set(row.sample_key, created);
      }
    }

    return {
      createdAtById,
      finishedMeals,
    };
  } catch {
    return {
      createdAtById: new Map<string, string>(),
      finishedMeals: 0,
    };
  }
}

export async function readRepeatHostPct() {
  const supabase = await createClient();
  const counts = new Map<string, number>();

  for (let page = 0; page < bookingPageLimit; page += 1) {
    const offset = page * bookingPageSize;
    const { data, error } = await supabase
      .from("bookings")
      .select("host_id, status")
      .in("status", [...countedStatuses])
      .range(offset, offset + bookingPageSize - 1);

    if (error || !data) {
      return 0;
    }

    for (const row of data) {
      if (typeof row.host_id !== "string") {
        continue;
      }

      counts.set(row.host_id, (counts.get(row.host_id) ?? 0) + 1);
    }

    if (data.length < bookingPageSize) {
      break;
    }
  }

  const booked = [...counts.values()];
  if (booked.length === 0) {
    return 0;
  }

  const repeat = booked.filter((count) => count >= 2).length;
  return Math.round((repeat / booked.length) * 100);
}

async function countFinishedMeals() {
  if (process.env.SUPABASE_SECRET_KEY) {
    try {
      const admin = createAdminClient();
      const finished = await admin
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("status", "finished");

      if (!finished.error && finished.count !== null) {
        return finished.count;
      }
    } catch {
      // Count from the public cook totals when the secret key cannot be used.
    }
  }

  const supabase = await createClient();
  const counted = await supabase.rpc("finished_meal_count");
  if (!counted.error && typeof counted.data === "number" && counted.data >= 0) {
    return counted.data;
  }

  const listed = await supabase.rpc("public_listed_cooks");
  if (listed.error || !Array.isArray(listed.data)) {
    return 0;
  }

  return listed.data.reduce((sum, row) => {
    if (!row || typeof row !== "object" || !("completed_orders" in row)) {
      return sum;
    }

    const count = typeof row.completed_orders === "number" ? row.completed_orders : Number(row.completed_orders);
    return Number.isFinite(count) && count > 0 ? sum + count : sum;
  }, 0);
}
