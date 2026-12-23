import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import { currencyCookie, isCurrency, type Currency } from "@/lib/currency";

export const getCurrency = cache(async (): Promise<Currency> => {
  const value = (await cookies()).get(currencyCookie)?.value;
  return isCurrency(value) ? value : "eur";
});
