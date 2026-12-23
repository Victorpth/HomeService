import "server-only";

import type { FxRate, FxRates } from "@/lib/currency";

export type { FxRate, FxRates };

const cacheMs = 60 * 60 * 1000;

const cached: {
  cny: { expiresAt: number; value: FxRate } | null;
  twd: { expiresAt: number; value: FxRate } | null;
} = {
  cny: null,
  twd: null,
};

export async function readFxRates(): Promise<FxRates> {
  const [cny, twd] = await Promise.all([readRate("cny"), readRate("twd")]);
  return { cny, twd };
}

async function readRate(quote: "cny" | "twd"): Promise<FxRate | null> {
  const current = cached[quote];

  if (current && current.expiresAt > Date.now()) {
    return current.value;
  }

  try {
    const response = await fetch(`https://api.frankfurter.dev/v2/rate/eur/${quote}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return current?.value ?? null;
    }

    const payload: unknown = await response.json();
    const parsed = parseRate(payload);
    if (!parsed) {
      return current?.value ?? null;
    }

    cached[quote] = { expiresAt: Date.now() + cacheMs, value: parsed };
    return parsed;
  } catch {
    return current?.value ?? null;
  }
}

function parseRate(payload: unknown): FxRate | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const row = payload as Record<string, unknown>;
  const rate = typeof row.rate === "number" ? row.rate : Number(row.rate);
  if (!Number.isFinite(rate) || rate <= 0 || typeof row.date !== "string") {
    return null;
  }

  return {
    rate,
    rateDate: row.date,
    fetchedAt: new Date().toISOString(),
  };
}
