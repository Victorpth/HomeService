import "server-only";

export type AddressSuggestion = {
  label: string;
  city: string;
  score: number;
};

export type AddressSearch = {
  query: string;
  fetchedAt: string;
  results: AddressSuggestion[];
};

const endpoint = "https://data.geopf.fr/geocodage/search";

export async function searchFrenchAddresses(query: string): Promise<AddressSearch | null> {
  const q = query.trim();
  if (q.length < 3 || q.length > 80) {
    return { query: q, fetchedAt: new Date().toISOString(), results: [] };
  }

  const url = new URL(endpoint);
  url.searchParams.set("q", q);
  url.searchParams.set("limit", "5");

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const payload: unknown = await response.json();
    return {
      query: q,
      fetchedAt: new Date().toISOString(),
      results: readSuggestions(payload),
    };
  } catch {
    return null;
  }
}

export async function verifyBookingAddress(address: string, zone: string) {
  const search = await searchFrenchAddresses(address);
  if (!search) {
    return { status: "unavailable" as const };
  }

  const match = search.results.find((item) => item.score >= 0.5 && cityMatches(zone, item.city, item.label));
  if (!match) {
    const otherCity = search.results.find((item) => item.score >= 0.5);
    if (otherCity) {
      return { status: "wrong-city" as const, city: otherCity.city };
    }

    return { status: "unknown" as const };
  }

  return { status: "ok" as const, label: match.label, fetchedAt: search.fetchedAt };
}

export function cityMatches(zone: string, city: string, label: string) {
  const expected = zone.trim().toLowerCase();
  return city.trim().toLowerCase() === expected || label.toLowerCase().includes(expected);
}

function readSuggestions(payload: unknown): AddressSuggestion[] {
  if (!payload || typeof payload !== "object" || !("features" in payload) || !Array.isArray(payload.features)) {
    return [];
  }

  return payload.features.flatMap((feature) => {
    if (!feature || typeof feature !== "object" || !("properties" in feature)) {
      return [];
    }

    const properties = feature.properties;
    if (!properties || typeof properties !== "object") {
      return [];
    }

    const row = properties as Record<string, unknown>;
    if (typeof row.label !== "string" || typeof row.city !== "string") {
      return [];
    }

    const score = typeof row.score === "number" ? row.score : Number(row.score);
    if (!Number.isFinite(score)) {
      return [];
    }

    return [{ label: row.label, city: row.city, score }];
  });
}
