import "server-only";

import { connection } from "next/server";

import { activeCurrency, rateFor } from "@/lib/currency";
import { readFxRates } from "@/lib/fx-api";
import { getCurrency } from "@/lib/get-currency";
import { getLocale } from "@/lib/i18n/get-locale";

export async function getPriceView() {
  await connection();
  const [locale, preferred, rates] = await Promise.all([getLocale(), getCurrency(), readFxRates()]);
  const currency = activeCurrency(preferred, rates);

  return {
    locale,
    preferred,
    currency,
    rate: rateFor(currency, rates),
    rates,
  };
}
