"use client";

import { createContext, useContext, type ReactNode } from "react";

import { activeCurrency, type Currency, type EuroCnyRate } from "@/lib/currency";

type CurrencyContextValue = {
  preferred: Currency;
  currency: Currency;
  rate: number | null;
  fx: EuroCnyRate | null;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({
  preferred,
  fx,
  children,
}: {
  preferred: Currency;
  fx: EuroCnyRate | null;
  children: ReactNode;
}) {
  const rate = fx?.rate ?? null;

  return (
    <CurrencyContext.Provider
      value={{
        preferred,
        currency: activeCurrency(preferred, rate),
        rate,
        fx,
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
