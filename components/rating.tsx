"use client";

import { useI18n } from "@/components/i18n/locale-provider";
import { fill } from "@/lib/i18n/config";

export function Stars({ value }: { value: number }) {
  const { copy } = useI18n();
  const score = Math.max(0, Math.min(5, value));
  const width = `${(score / 5) * 100}%`;

  return (
    <span className="inline-flex items-center gap-2" aria-label={fill(copy.outOfFive, { score: score.toFixed(1) })}>
      <span className="relative inline-block text-[1.05rem] leading-none tracking-tight text-navy/15" aria-hidden="true">
        ★★★★★
        <span className="absolute top-0 left-0 overflow-hidden text-copper" style={{ width }}>
          ★★★★★
        </span>
      </span>
      <span className="text-sm font-semibold text-navy">{score.toFixed(1)}</span>
    </span>
  );
}
