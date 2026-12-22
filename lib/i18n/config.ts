export const locales = ["en", "zh"] as const;

export type Locale = (typeof locales)[number];

export const localeCookie = "hs_locale";

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "zh";
}

export function htmlLang(locale: Locale) {
  return locale === "zh" ? "zh-CN" : "en";
}

export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}
