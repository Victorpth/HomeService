"use client";

import { useCurrency } from "@/components/currency-provider";
import { useI18n } from "@/components/i18n/locale-provider";
import { fill } from "@/lib/i18n/config";
import type { FxRate } from "@/lib/currency";

export function FxNote() {
  const { copy } = useI18n();
  const { currency, rates } = useCurrency();

  if (currency === "cny") {
    return <RateNote rate={rates.cny} note={copy.fxNote} error={copy.fxError} />;
  }

  if (currency === "twd") {
    return <RateNote rate={rates.twd} note={copy.fxNoteTwd} error={copy.fxErrorTwd} />;
  }

  return (
    <div className="flex flex-col gap-1">
      <RateNote rate={rates.cny} note={copy.fxNote} error={copy.fxError} />
      <RateNote rate={rates.twd} note={copy.fxNoteTwd} error={copy.fxErrorTwd} />
    </div>
  );
}

function RateNote({
  rate,
  note,
  error,
}: {
  rate: FxRate | null;
  note: string;
  error: string;
}) {
  if (!rate) {
    return <p className="text-sm text-muted">{error}</p>;
  }

  return (
    <p className="text-sm text-muted">
      {fill(note, {
        rate: rate.rate.toFixed(3),
        date: rate.rateDate,
        time: formatStamp(rate.fetchedAt),
      })}
    </p>
  );
}

function formatStamp(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date(value));
}
