export function priceForGuests(priceForFour: number, guests: number) {
  const party = Math.min(20, Math.max(1, guests));
  return Math.max(1, Math.round((priceForFour * party) / 4));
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
