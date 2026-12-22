import "server-only";

export type EuroCnyRate = {
  rate: number;
  rateDate: string;
  fetchedAt: string;
};

const endpoint = "https://api.frankfurter.dev/v2/rate/eur/cny";
const cacheMs = 60 * 60 * 1000;

let cached: { expiresAt: number; value: EuroCnyRate } | null = null;

export async function readEuroCnyRate(): Promise<EuroCnyRate | null> {
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  try {
    const response = await fetch(endpoint, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return cached?.value ?? null;
    }

    const payload: unknown = await response.json();
    const parsed = readRate(payload);
    if (!parsed) {
      return cached?.value ?? null;
    }

    cached = { expiresAt: Date.now() + cacheMs, value: parsed };
    return parsed;
  } catch {
    return cached?.value ?? null;
  }
}

export function yuanAmount(amountEur: number, rate: number) {
  return Math.round(amountEur * rate);
}

function readRate(payload: unknown): EuroCnyRate | null {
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
