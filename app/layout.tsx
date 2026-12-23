import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { connection } from "next/server";
import { Suspense } from "react";

import { CurrencyProvider } from "@/components/currency-provider";
import { LocaleProvider } from "@/components/i18n/locale-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { readFxRates } from "@/lib/fx-api";
import { getCurrency } from "@/lib/get-currency";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "HomeService",
    template: "%s · HomeService",
  },
  description: "Book a cook at home.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        <Suspense fallback={<AppFallback />}>
          <LocalizedApp>{children}</LocalizedApp>
        </Suspense>
      </body>
    </html>
  );
}

async function LocalizedApp({ children }: { children: React.ReactNode }) {
  await connection();
  const locale = await getLocale();
  const copy = getCopy(locale);
  const [preferred, rates] = await Promise.all([getCurrency(), readFxRates()]);

  return (
    <LocaleProvider locale={locale} copy={copy}>
      <CurrencyProvider preferred={preferred} rates={rates}>
        <SiteHeader />
        {children}
        <SiteFooter />
      </CurrencyProvider>
    </LocaleProvider>
  );
}

function AppFallback() {
  return (
    <>
      <header className="border-b border-white/10 bg-navy text-paper">
        <div className="mx-auto flex w-full max-w-6xl items-center px-4 py-4 sm:px-6">
          <span className="text-lg font-semibold tracking-tight">HomeService</span>
        </div>
      </header>
      <main className="flex flex-1 flex-col" />
    </>
  );
}
