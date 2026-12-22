import { addDaysKey } from "@/lib/calendar";

export type SampleDish = {
  name: string;
  nameZh: string;
  priceEur: number;
  photo: string;
};

export type SampleCook = {
  id: string;
  name: string;
  cuisine: string;
  specialty: string;
  specialtyZh: string;
  bio: string;
  bioZh: string;
  zone: string;
  rating: number;
  completedOrders: number;
  dishes: SampleDish[];
  profileHref?: string;
  demo?: boolean;
  bookedDates?: string[];
};

export type SampleReview = {
  id: string;
  cookId: string;
  author: string;
  rating: number;
  comment: string;
  commentZh: string;
};

export const catalogZones = ["Paris", "Lyon", "Bordeaux", "Lille"] as const;

export const catalogCuisines = [
  "Indian",
  "French",
  "Italian",
  "Japanese",
  "Mexican",
  "Lebanese",
  "Vietnamese",
  "Thai",
  "Korean",
  "Greek",
  "Spanish",
  "Moroccan",
  "Chinese",
  "Turkish",
  "Peruvian",
  "Ethiopian",
  "Mediterranean",
  "Middle Eastern",
  "American",
  "Other",
] as const;

export const priceBounds = { min: 40, max: 80 };

export const catalogPageSize = 12;

export const catalogReviewPageSize = 10;

const blockedDayOffsets: Record<string, number[]> = {
  "demo-anika": [2, 9, 16, 23],
  camille: [1, 4, 8, 12, 19],
  marco: [2, 3, 9, 15, 21],
  aiko: [1, 6, 11, 16, 22],
  sofia: [3, 5, 10, 14, 20],
  rami: [2, 5, 11, 18, 25],
  linh: [1, 4, 13, 20, 26],
  priya: [3, 6, 10, 16, 24],
  niran: [2, 8, 14, 21, 27],
  helene: [0, 5, 9, 17, 23],
  giulia: [4, 7, 12, 18, 26],
  yuna: [1, 6, 15, 19, 28],
  elena: [2, 8, 11, 16, 22],
  diego: [0, 3, 9, 13, 20],
  amira: [5, 7, 12, 21, 27],
  mei: [1, 4, 10, 14, 19],
  emre: [2, 6, 11, 17, 24],
  ines: [3, 8, 15, 18, 25],
  sara: [0, 6, 9, 16, 23],
};

export function topCooksInCity(
  cooks: SampleCook[],
  city: string,
  limit = 4,
  hiddenIds: readonly string[] = [],
) {
  const hidden = new Set(hiddenIds);
  return cooks
    .filter((cook) => cook.zone === city && !hidden.has(cook.id))
    .sort((left, right) => right.rating - left.rating || right.completedOrders - left.completedOrders)
    .slice(0, limit);
}

export function lowestPrice(cook: SampleCook) {
  if (cook.dishes.length === 0) {
    return 0;
  }

  return Math.min(...cook.dishes.map((dish) => dish.priceEur));
}

export function cookHasDishInRange(cook: SampleCook, minPrice: number, maxPrice: number) {
  return cook.dishes.some((dish) => dish.priceEur >= minPrice && dish.priceEur <= maxPrice);
}

export function unavailableDateKeys(cook: SampleCook, today: string) {
  if (cook.bookedDates) {
    return cook.bookedDates.filter((date) => date >= today);
  }

  return (blockedDayOffsets[cook.id] ?? []).map((offset) => addDaysKey(today, offset));
}

export function isCookFreeOn(cook: SampleCook, date: string, today: string) {
  return date >= today && !unavailableDateKeys(cook, today).includes(date);
}

export function priceBoundsFromCooks(cooks: SampleCook[]) {
  const prices = cooks.flatMap((cook) => cook.dishes.map((dish) => dish.priceEur));

  if (prices.length === 0) {
    return priceBounds;
  }

  return {
    min: Math.min(priceBounds.min, ...prices),
    max: Math.max(priceBounds.max, ...prices),
  };
}

export function zonesFromCooks(cooks: SampleCook[]) {
  const present = new Set(cooks.map((cook) => cook.zone));
  const known = catalogZones.filter((zone) => present.has(zone));
  const extras = [...present].filter((zone) => !catalogZones.includes(zone as (typeof catalogZones)[number])).sort();
  return [...known, ...extras];
}

export function cuisinesFromCooks(cooks: SampleCook[]) {
  const present = new Set(cooks.map((cook) => cook.cuisine));
  const known = catalogCuisines.filter((cuisine) => present.has(cuisine));
  const extras = [...present]
    .filter((cuisine) => !catalogCuisines.includes(cuisine as (typeof catalogCuisines)[number]))
    .sort();
  return [...known, ...extras];
}
