"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";

import { currencyCookie, isCurrency } from "@/lib/currency";

export async function setCurrency(currency: string) {
  if (!isCurrency(currency)) {
    return;
  }

  (await cookies()).set(currencyCookie, currency, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  refresh();
}
