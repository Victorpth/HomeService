"use client";

import { useI18n } from "@/components/i18n/locale-provider";

export function HomeFallback() {
  const { copy } = useI18n();

  return (
    <section className="bg-navy text-paper">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-14">
        <h1 className="max-w-2xl whitespace-pre-line text-4xl font-semibold tracking-tight sm:text-5xl">{copy.heroTitle}</h1>
        <p className="text-sm text-paper/70">{copy.loading}</p>
      </div>
    </section>
  );
}
