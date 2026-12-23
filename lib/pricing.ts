import type { Currency } from "@/lib/currency";

export function priceForGuests(priceForFour: number, guests: number) {
  const party = Math.min(20, Math.max(1, guests));
  return Math.max(1, Math.round((priceForFour * party) / 4));
}

export function yuanAmount(amountEur: number, rate: number) {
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

export function yuanLabel(amountEur: number, rate: number, locale = "en") {
  const yuan = yuanAmount(amountEur, rate);
  return locale === "zh" ? `${yuan} 元` : `${yuan} CNY`;
}

export function displayAmount(
  amountEur: number,
  currency: Currency,
  rate: number | null,
  locale = "en",
) {
  if (currency === "cny" && rate) {
    return yuanLabel(amountEur, rate, locale);
  }

  return euroLabel(amountEur, locale);
}

export function displayForFour(
  priceForFour: number,
  currency: Currency,
  rate: number | null,
  locale = "en",
) {
  if (currency === "cny" && rate) {
    const yuan = yuanAmount(priceForFour, rate);
    return locale === "zh" ? `${yuan} 元 / 4人` : `${yuan} CNY for 4`;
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
  if (currency === "cny" && rate) {
    const minYuan = yuanAmount(minPrice, rate);
    const maxYuan = yuanAmount(maxPrice, rate);
    return locale === "zh" ? `${minYuan}–${maxYuan} 元` : `${minYuan}–${maxYuan} CNY`;
  }

  return euroRangeLabel(minPrice, maxPrice, locale);
}
