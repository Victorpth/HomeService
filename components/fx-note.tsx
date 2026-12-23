"use client";

import { useCurrency } from "@/components/currency-provider";
import { useI18n } from "@/components/i18n/locale-provider";
import { fill } from "@/lib/i18n/config";

export function FxNote() {
  const { copy } = useI18n();
  const { fx } = useCurrency();

  if (!fx) {
    return <p className="text-sm text-muted">{copy.fxError}</p>;
  }

  return (
    <p className="text-sm text-muted">
      {fill(copy.fxNote, {
        rate: fx.rate.toFixed(3),
        date: fx.rateDate,
        time: formatStamp(fx.fetchedAt),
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
