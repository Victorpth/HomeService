"use client";

import { useI18n } from "@/components/i18n/locale-provider";

export function LoadingText({
  children,
  className = "text-sm text-muted",
}: {
  children?: string;
  className?: string;
}) {
  const { copy } = useI18n();
  return <p className={className}>{children ?? copy.loading}</p>;
}
