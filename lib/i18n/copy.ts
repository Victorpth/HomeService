import { en, type Copy } from "@/lib/i18n/en";
import { zh } from "@/lib/i18n/zh";
import type { Locale } from "@/lib/i18n/config";

export type { Copy };

export function getCopy(locale: Locale): Copy {
  return locale === "zh" ? zh : en;
}

export function cityLabel(copy: Copy, city: string) {
  return copy.cities[city as keyof Copy["cities"]] ?? city;
}

export function cuisineLabelFor(copy: Copy, cuisine: string) {
  return copy.cuisines[cuisine as keyof Copy["cuisines"]] ?? cuisine;
}

export function roleLabel(copy: Copy, role: string) {
  if (role === "host") return copy.roleHost;
  if (role === "cook") return copy.roleCook;
  if (role === "admin") return copy.roleAdmin;
  if (role === "super_admin") return copy.roleSuperAdmin;
  return role;
}
