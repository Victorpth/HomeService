"use client";

import { useTransition } from "react";

import { setLocale } from "@/app/actions/set-locale";
import { useI18n } from "@/components/i18n/locale-provider";
import type { Locale } from "@/lib/i18n/config";

const buttonClassName =
  "inline-flex min-h-11 items-center border-b-2 px-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper";

export function LanguageSwitch() {
  const { locale, copy } = useI18n();
  const [pending, startTransition] = useTransition();

  function choose(next: Locale) {
    if (next === locale || pending) {
      return;
    }

    startTransition(() => {
      void setLocale(next);
    });
  }

  return (
    <div className="flex items-center gap-1" role="group" aria-label={copy.language}>
      <LanguageButton active={locale === "en"} disabled={pending} onClick={() => choose("en")}>
        {copy.english}
      </LanguageButton>
      <LanguageButton active={locale === "zh"} disabled={pending} onClick={() => choose("zh")}>
        {copy.chinese}
      </LanguageButton>
    </div>
  );
}

function LanguageButton({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`${buttonClassName} ${
        active ? "border-copper text-paper" : "border-transparent text-paper/75 hover:border-paper/40 hover:text-paper"
      }`}
    >
      {children}
    </button>
  );
}
