"use client";

import { createContext, useContext, type ReactNode } from "react";

import { activeCurrency, rateFor, type Currency, type FxRates } from "@/lib/currency";

type CurrencyContextValue = {
  preferred: Currency;
  currency: Currency;
  rate: number | null;
  rates: FxRates;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({
  preferred,
  rates,
  children,
}: {
  preferred: Currency;
  rates: FxRates;
  children: ReactNode;
}) {
  const currency = activeCurrency(preferred, rates);

  return (
    <CurrencyContext.Provider
      value={{
        preferred,
        currency,
        rate: rateFor(currency, rates),
        rates,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const value = useContext(CurrencyContext);

  if (!value) {
    throw new Error("useCurrency must be used within CurrencyProvider");
  }

  return value;
}
