import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function suspendedCatalogKeys() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("suspended_catalog_keys");

  if (error || !Array.isArray(data)) {
    return [];
  }

  return data.filter((key): key is string => typeof key === "string");
}
