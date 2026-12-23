"use client";

import { useTransition } from "react";

import { setCurrency } from "@/app/actions/set-currency";
import { useCurrency } from "@/components/currency-provider";
import { useI18n } from "@/components/i18n/locale-provider";
import { rateFor, type Currency } from "@/lib/currency";

export function CurrencySwitch({ tone = "header" }: { tone?: "header" | "price" }) {
  const { copy } = useI18n();
  const { preferred, rates } = useCurrency();
  const [pending, startTransition] = useTransition();
  const cnyReady = rateFor("cny", rates) !== null;
  const twdReady = rateFor("twd", rates) !== null;
  const selected =
    preferred === "cny" && cnyReady ? "cny" : preferred === "twd" && twdReady ? "twd" : "eur";

  function choose(next: Currency) {
    if (next === preferred || pending) {
      return;
    }

    if ((next === "cny" && !cnyReady) || (next === "twd" && !twdReady)) {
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
        active={selected === "eur"}
        disabled={pending}
        label={copy.euro}
        tone={tone}
        onClick={() => choose("eur")}
      >
        <EuropeFlag />
      </FlagButton>
      <FlagButton
        active={selected === "cny"}
        disabled={pending || !cnyReady}
        label={copy.yuan}
        tone={tone}
        onClick={() => choose("cny")}
      >
        <ChinaFlag />
      </FlagButton>
      <FlagButton
        active={selected === "twd"}
        disabled={pending || !twdReady}
        label={copy.taiwanDollar}
        tone={tone}
        onClick={() => choose("twd")}
      >
        <TaiwanFlag />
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

function TaiwanFlag() {
  return (
    <svg viewBox="0 0 24 16" className="h-3.5 w-5 rounded-[2px]" aria-hidden="true">
      <rect width="24" height="16" fill="#FE0000" />
      <rect width="12" height="8" fill="#000095" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => {
        const rad = ((angle - 90) * Math.PI) / 180;
        const x = Number((6 + Math.cos(rad) * 2.15).toFixed(3));
        const y = Number((4 + Math.sin(rad) * 2.15).toFixed(3));
        return <circle key={angle} cx={x} cy={y} r="0.38" fill="#FFFFFF" />;
      })}
      <circle cx="6" cy="4" r="1.15" fill="#FFFFFF" />
      <circle cx="6" cy="4" r="0.72" fill="#000095" />
      <circle cx="6" cy="4" r="0.42" fill="#FFFFFF" />
    </svg>
  );
}
