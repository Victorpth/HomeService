export const currencies = ["eur", "cny", "twd"] as const;

export type Currency = (typeof currencies)[number];

export type FxRate = {
  rate: number;
  rateDate: string;
  fetchedAt: string;
};

export type FxRates = {
  cny: FxRate | null;
  twd: FxRate | null;
};

export const currencyCookie = "hs_currency";

export function isCurrency(value: unknown): value is Currency {
  return value === "eur" || value === "cny" || value === "twd";
}

export function rateFor(currency: Currency, rates: FxRates): number | null {
  if (currency === "cny") {
    return rates.cny?.rate ?? null;
  }

  if (currency === "twd") {
    return rates.twd?.rate ?? null;
  }

  return null;
}

export function activeCurrency(preferred: Currency, rates: FxRates): Currency {
  return preferred !== "eur" && rateFor(preferred, rates) ? preferred : "eur";
}
