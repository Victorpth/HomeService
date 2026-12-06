import { addDaysKey } from "@/lib/calendar";

export type SampleDish = {
  name: string;
  priceEur: number;
};

export type SampleCook = {
  id: string;
  name: string;
  cuisine: string;
  specialty: string;
  zone: string;
  rating: number;
  completedOrders: number;
  dishes: SampleDish[];
  photo: string;
};

export type SampleReview = {
  id: string;
  cookId: string;
  author: string;
  rating: number;
  comment: string;
};

export const sampleCooks: SampleCook[] = [
  {
    id: "camille",
    name: "Camille Laurent",
    cuisine: "French",
    specialty: "Seasonal French cooking",
    zone: "Paris 11th",
    rating: 5,
    completedOrders: 62,
    dishes: [
      { name: "Herb roast chicken", priceEur: 85 },
      { name: "Sole meunière", priceEur: 92 },
      { name: "Ratatouille tart", priceEur: 64 },
    ],
    photo: "/samples/camille-chicken.jpg",
  },
  {
    id: "marco",
    name: "Marco Bellini",
    cuisine: "Italian",
    specialty: "Handmade pasta",
    zone: "Paris 6th",
    rating: 4.5,
    completedOrders: 51,
    dishes: [
      { name: "Tagliatelle al ragù", priceEur: 72 },
      { name: "Osso buco", priceEur: 88 },
      { name: "Lemon ricotta ravioli", priceEur: 76 },
    ],
    photo: "/samples/marco-pasta.jpg",
  },
  {
    id: "aiko",
    name: "Aiko Tanaka",
    cuisine: "Japanese",
    specialty: "Home-style Japanese",
    zone: "Paris 3rd",
    rating: 5,
    completedOrders: 34,
    dishes: [
      { name: "Miso glazed salmon", priceEur: 90 },
      { name: "Chicken karaage", priceEur: 74 },
      { name: "Vegetable donburi", priceEur: 66 },
    ],
    photo: "/samples/aiko-salmon.jpg",
  },
  {
    id: "sofia",
    name: "Sofia Reyes",
    cuisine: "Mexican",
    specialty: "Family Mexican cooking",
    zone: "Paris 18th",
    rating: 4.5,
    completedOrders: 44,
    dishes: [
      { name: "Slow-cooked pork tacos", priceEur: 68 },
      { name: "Chicken mole", priceEur: 82 },
      { name: "Street-style elote", priceEur: 58 },
    ],
    photo: "/samples/sofia-tacos.jpg",
  },
  {
    id: "rami",
    name: "Rami Haddad",
    cuisine: "Lebanese",
    specialty: "Family Lebanese cooking",
    zone: "Paris 15th",
    rating: 4.5,
    completedOrders: 41,
    dishes: [
      { name: "Grilled lamb kofta", priceEur: 78 },
      { name: "Fish sayadieh", priceEur: 86 },
      { name: "Mezze and fattoush", priceEur: 62 },
    ],
    photo: "/samples/rami-lamb.jpg",
  },
  {
    id: "linh",
    name: "Linh Pham",
    cuisine: "Vietnamese",
    specialty: "Home-style Vietnamese",
    zone: "Paris 13th",
    rating: 5,
    completedOrders: 27,
    dishes: [
      { name: "Caramel pork", priceEur: 70 },
      { name: "Beef pho", priceEur: 64 },
      { name: "Fresh summer rolls", priceEur: 58 },
    ],
    photo: "/samples/linh-pork.jpg",
  },
  {
    id: "priya",
    name: "Priya Shah",
    cuisine: "Indian",
    specialty: "North Indian home cooking",
    zone: "Paris 10th",
    rating: 4.5,
    completedOrders: 39,
    dishes: [
      { name: "Butter chicken", priceEur: 76 },
      { name: "Lamb biryani", priceEur: 84 },
      { name: "Palak paneer", priceEur: 68 },
    ],
    photo: "/samples/priya-chicken.jpg",
  },
  {
    id: "niran",
    name: "Niran Somsak",
    cuisine: "Thai",
    specialty: "Bangkok home cooking",
    zone: "Paris 2nd",
    rating: 5,
    completedOrders: 23,
    dishes: [
      { name: "Green curry", priceEur: 74 },
      { name: "Pad thai", priceEur: 66 },
      { name: "Mango and sticky rice", priceEur: 54 },
    ],
    photo: "/samples/niran-curry.jpg",
  },
];

export const sampleReviews: SampleReview[] = [
  {
    id: "emma-camille",
    cookId: "camille",
    author: "Emma",
    rating: 5,
    comment:
      "Camille cooked for my parents' anniversary. The chicken was perfect, and she left the kitchen tidy.",
  },
  {
    id: "noah-camille",
    cookId: "camille",
    author: "Noah",
    rating: 5,
    comment: "Calm and precise. The herbs tasted like the market that morning.",
  },
  {
    id: "james-marco",
    cookId: "marco",
    author: "James",
    rating: 5,
    comment: "The pasta tasted like Sunday lunch at his family's table. Our guests asked for the recipe.",
  },
  {
    id: "claire-marco",
    cookId: "marco",
    author: "Claire",
    rating: 4,
    comment: "Generous portions and a relaxed evening. I would book him again on a weeknight.",
  },
  {
    id: "priya-aiko",
    cookId: "aiko",
    author: "Priya",
    rating: 5,
    comment: "The salmon was delicate and the table felt considered. A quiet, beautiful meal.",
  },
  {
    id: "hugo-aiko",
    cookId: "aiko",
    author: "Hugo",
    rating: 5,
    comment: "Aiko worked in our small kitchen without any fuss. Every plate was balanced.",
  },
  {
    id: "lucas-sofia",
    cookId: "sofia",
    author: "Lucas",
    rating: 5,
    comment: "The tacos were the center of the night. Sofia made the room feel like a celebration.",
  },
  {
    id: "maya-sofia",
    cookId: "sofia",
    author: "Maya",
    rating: 4,
    comment: "Bright, homemade food and a warm presence. Easy to share with friends at home.",
  },
  {
    id: "lea-rami",
    cookId: "rami",
    author: "Léa",
    rating: 5,
    comment: "The kofta tasted of the grill, and the mezze kept the whole table talking.",
  },
  {
    id: "omar-linh",
    cookId: "linh",
    author: "Omar",
    rating: 5,
    comment: "The caramel pork was glossy and balanced. Linh worked quietly in our kitchen.",
  },
  {
    id: "chloe-priya",
    cookId: "priya",
    author: "Chloé",
    rating: 4,
    comment: "Generous butter chicken and rice that actually tasted homemade.",
  },
  {
    id: "theo-niran",
    cookId: "niran",
    author: "Théo",
    rating: 5,
    comment: "The green curry was fragrant without being heavy. We booked the evening for friends.",
  },
];

export const sampleCuisines = [
  "French",
  "Italian",
  "Japanese",
  "Mexican",
  "Lebanese",
  "Vietnamese",
  "Indian",
  "Thai",
] as const;

export const sampleZones = [
  "Paris 11th",
  "Paris 6th",
  "Paris 3rd",
  "Paris 18th",
  "Paris 15th",
  "Paris 13th",
  "Paris 10th",
  "Paris 2nd",
] as const;

export const priceBounds = { min: 50, max: 120 };

const blockedDayOffsets: Record<string, number[]> = {
  camille: [1, 4, 7, 8, 12, 19],
  marco: [2, 3, 7, 9, 15, 21],
  aiko: [1, 6, 7, 11, 16, 22],
  sofia: [3, 5, 7, 10, 14, 20],
  rami: [2, 5, 7, 11, 18],
  linh: [1, 4, 7, 13, 20],
  priya: [3, 6, 7, 10, 16],
  niran: [2, 7, 8, 14, 21],
};

export function lowestPrice(cook: SampleCook) {
  return Math.min(...cook.dishes.map((dish) => dish.priceEur));
}

export function cookHasDishInRange(cook: SampleCook, minPrice: number, maxPrice: number) {
  return cook.dishes.some((dish) => dish.priceEur >= minPrice && dish.priceEur <= maxPrice);
}

export function reviewsForCook(cookId: string) {
  return sampleReviews.filter((review) => review.cookId === cookId);
}

export function unavailableDateKeys(cookId: string, today: string) {
  return (blockedDayOffsets[cookId] ?? []).map((offset) => addDaysKey(today, offset));
}

export function isCookFreeOn(cookId: string, date: string, today: string) {
  return date >= today && !unavailableDateKeys(cookId, today).includes(date);
}
