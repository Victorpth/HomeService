export function priceForGuests(priceForFour: number, guests: number) {
  const party = Math.min(20, Math.max(1, guests));
  return Math.max(1, Math.round((priceForFour * party) / 4));
}

export function forFourLabel(priceForFour: number) {
  return `${priceForFour} EUR for 4`;
}
