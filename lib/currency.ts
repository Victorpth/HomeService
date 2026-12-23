export const currencies = ["eur", "cny"] as const;

export type Currency = (typeof currencies)[number];

export type EuroCnyRate = {
  rate: number;
  rateDate: string;
  fetchedAt: string;
};

export const currencyCookie = "hs_currency";

export function isCurrency(value: unknown): value is Currency {
  return value === "eur" || value === "cny";
}

export function activeCurrency(preferred: Currency, rate: number | null): Currency {
  return preferred === "cny" && rate ? "cny" : "eur";
}
