import type { Locale } from "@/lib/i18n/config";

export function localizedText(locale: Locale, english: string, chinese: string | null | undefined) {
  if (locale === "zh") {
    const value = chinese?.trim() ?? "";
    if (value.length > 0) {
      return value;
    }
  }

  return english;
}

export function readOptionalText(value: unknown) {
  if (value == null) {
    return null;
  }

  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
