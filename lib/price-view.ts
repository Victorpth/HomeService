import "server-only";

import { connection } from "next/server";

import { activeCurrency } from "@/lib/currency";
import { readEuroCnyRate } from "@/lib/fx-api";
import { getCurrency } from "@/lib/get-currency";
import { getLocale } from "@/lib/i18n/get-locale";

export async function getPriceView() {
  await connection();
  const [locale, preferred, fx] = await Promise.all([getLocale(), getCurrency(), readEuroCnyRate()]);
  const rate = fx?.rate ?? null;

  return {
    locale,
    preferred,
    currency: activeCurrency(preferred, rate),
    rate,
    fx,
  };
}
