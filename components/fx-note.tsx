import { fill } from "@/lib/i18n/config";
import type { Copy } from "@/lib/i18n/copy";
import type { EuroCnyRate } from "@/lib/fx-api";

export function FxNote({
  copy,
  rate,
}: {
  copy: Copy;
  rate: EuroCnyRate | null;
}) {
  if (!rate) {
    return <p className="text-sm text-muted">{copy.fxError}</p>;
  }

  return (
    <p className="text-sm text-muted">
      {fill(copy.fxNote, {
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
