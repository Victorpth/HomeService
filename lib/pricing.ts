import type { Currency } from "@/lib/currency";

export function priceForGuests(priceForFour: number, guests: number) {
  const party = Math.min(20, Math.max(1, guests));
  return Math.max(1, Math.round((priceForFour * party) / 4));
}

export function convertAmount(amountEur: number, rate: number) {
  return Math.round(amountEur * rate);
}

export function forFourLabel(priceForFour: number, locale = "en") {
  return locale === "zh" ? `${priceForFour} 欧元 / 4人` : `${priceForFour} EUR for 4`;
}

export function euroLabel(amount: number, locale = "en") {
  return locale === "zh" ? `${amount} 欧元` : `${amount} EUR`;
}

export function euroRangeLabel(minPrice: number, maxPrice: number, locale = "en") {
  return locale === "zh" ? `${minPrice}–${maxPrice} 欧元` : `${minPrice}–${maxPrice} EUR`;
}

export function convertedLabel(amountEur: number, rate: number, currency: Exclude<Currency, "eur">, locale = "en") {
  const amount = convertAmount(amountEur, rate);

  if (currency === "twd") {
    return locale === "zh" ? `${amount} 新台币` : `${amount} TWD`;
  }

  return locale === "zh" ? `${amount} 元` : `${amount} CNY`;
}

export function displayAmount(
  amountEur: number,
  currency: Currency,
  rate: number | null,
  locale = "en",
) {
  if ((currency === "cny" || currency === "twd") && rate) {
    return convertedLabel(amountEur, rate, currency, locale);
  }

  return euroLabel(amountEur, locale);
}

export function displayForFour(
  priceForFour: number,
  currency: Currency,
  rate: number | null,
  locale = "en",
) {
  if ((currency === "cny" || currency === "twd") && rate) {
    const amount = convertAmount(priceForFour, rate);
    if (currency === "twd") {
      return locale === "zh" ? `${amount} 新台币 / 4人` : `${amount} TWD for 4`;
    }

    return locale === "zh" ? `${amount} 元 / 4人` : `${amount} CNY for 4`;
  }

  return forFourLabel(priceForFour, locale);
}

export function displayRange(
  minPrice: number,
  maxPrice: number,
  currency: Currency,
  rate: number | null,
  locale = "en",
) {
  if ((currency === "cny" || currency === "twd") && rate) {
    const minAmount = convertAmount(minPrice, rate);
    const maxAmount = convertAmount(maxPrice, rate);
    if (currency === "twd") {
      return locale === "zh" ? `${minAmount}–${maxAmount} 新台币` : `${minAmount}–${maxAmount} TWD`;
    }

    return locale === "zh" ? `${minAmount}–${maxAmount} 元` : `${minAmount}–${maxAmount} CNY`;
  }

  return euroRangeLabel(minPrice, maxPrice, locale);
}
