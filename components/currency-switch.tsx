"use client";

import { useTransition } from "react";

import { setCurrency } from "@/app/actions/set-currency";
import { useCurrency } from "@/components/currency-provider";
import { useI18n } from "@/components/i18n/locale-provider";
import type { Currency } from "@/lib/currency";

export function CurrencySwitch({ tone = "header" }: { tone?: "header" | "price" }) {
  const { copy } = useI18n();
  const { preferred, rate } = useCurrency();
  const [pending, startTransition] = useTransition();
  const yuanReady = rate !== null;

  function choose(next: Currency) {
    if (next === preferred || pending || (next === "cny" && !yuanReady)) {
      return;
    }

    startTransition(() => {
      void setCurrency(next);
    });
  }

  return (
    <div
      className={`inline-flex items-center gap-1 ${tone === "header" ? "" : "rounded-full bg-navy/5 p-1"}`}
      role="group"
      aria-label={copy.currency}
    >
      <FlagButton
        active={preferred === "eur" || !yuanReady}
        disabled={pending}
        label={copy.euro}
        tone={tone}
        onClick={() => choose("eur")}
      >
        <EuropeFlag />
      </FlagButton>
      <FlagButton
        active={preferred === "cny" && yuanReady}
        disabled={pending || !yuanReady}
        label={copy.yuan}
        tone={tone}
        onClick={() => choose("cny")}
      >
        <ChinaFlag />
      </FlagButton>
    </div>
  );
}

function FlagButton({
  active,
  disabled,
  label,
  tone,
  onClick,
  children,
}: {
  active: boolean;
  disabled: boolean;
  label: string;
  tone: "header" | "price";
  onClick: () => void;
  children: React.ReactNode;
}) {
  const activeClass =
    tone === "header"
      ? "border-copper bg-white/10"
      : "border-copper bg-white shadow-sm";
  const idleClass =
    tone === "header"
      ? "border-transparent hover:border-paper/40"
      : "border-transparent hover:border-navy/20";

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition disabled:opacity-40 ${
        active ? activeClass : idleClass
      }`}
    >
      {children}
    </button>
  );
}

function EuropeFlag() {
  return (
    <svg viewBox="0 0 24 16" className="h-3.5 w-5 rounded-[2px]" aria-hidden="true">
      <rect width="24" height="16" fill="#003399" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => {
        const rad = ((angle - 90) * Math.PI) / 180;
        const x = Number((12 + Math.cos(rad) * 4.2).toFixed(3));
        const y = Number((8 + Math.sin(rad) * 4.2).toFixed(3));
        return <circle key={angle} cx={x} cy={y} r="0.7" fill="#FFCC00" />;
      })}
    </svg>
  );
}

function ChinaFlag() {
  return (
    <svg viewBox="0 0 24 16" className="h-3.5 w-5 rounded-[2px]" aria-hidden="true">
      <rect width="24" height="16" fill="#DE2910" />
      <polygon points="4.2,2.2 4.8,4 6.7,4 5.2,5.1 5.8,6.9 4.2,5.8 2.6,6.9 3.2,5.1 1.7,4 3.6,4" fill="#FFDE00" />
      <circle cx="8.3" cy="2.4" r="0.55" fill="#FFDE00" />
      <circle cx="9.6" cy="3.7" r="0.55" fill="#FFDE00" />
      <circle cx="9.6" cy="5.5" r="0.55" fill="#FFDE00" />
      <circle cx="8.3" cy="6.8" r="0.55" fill="#FFDE00" />
    </svg>
  );
}
