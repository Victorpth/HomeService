"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";

import { htmlLang, type Locale } from "@/lib/i18n/config";
import type { Copy } from "@/lib/i18n/copy";

type LocaleContextValue = {
  locale: Locale;
  copy: Copy;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  locale,
  copy,
  children,
}: {
  locale: Locale;
  copy: Copy;
  children: ReactNode;
}) {
  useEffect(() => {
    document.documentElement.lang = htmlLang(locale);
  }, [locale]);

  return <LocaleContext.Provider value={{ locale, copy }}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const value = useContext(LocaleContext);

  if (!value) {
    throw new Error("useI18n must be used within LocaleProvider");
  }

  return value;
}
