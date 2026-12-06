import { addDaysKey } from "@/lib/calendar";

export type SampleDish = {
  name: string;
  priceEur: number;
  photo: string;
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
      { name: "Herb roast chicken", priceEur: 85, photo: "/samples/camille-chicken.jpg" },
      { name: "Sole meunière", priceEur: 92, photo: "/samples/camille-sole.jpg" },
      { name: "Ratatouille tart", priceEur: 64, photo: "/samples/camille-tart.jpg" },
    ],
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
      { name: "Tagliatelle al ragù", priceEur: 72, photo: "/samples/marco-pasta.jpg" },
      { name: "Osso buco", priceEur: 88, photo: "/samples/marco-osso.jpg" },
      { name: "Lemon ricotta ravioli", priceEur: 76, photo: "/samples/marco-ravioli.jpg" },
    ],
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
      { name: "Miso glazed salmon", priceEur: 90, photo: "/samples/aiko-salmon.jpg" },
      { name: "Chicken karaage", priceEur: 74, photo: "/samples/aiko-karaage.jpg" },
      { name: "Vegetable donburi", priceEur: 66, photo: "/samples/aiko-donburi.jpg" },
    ],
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
      { name: "Slow-cooked pork tacos", priceEur: 68, photo: "/samples/sofia-tacos.jpg" },
      { name: "Chicken mole", priceEur: 82, photo: "/samples/sofia-mole.jpg" },
      { name: "Street-style elote", priceEur: 58, photo: "/samples/sofia-elote.jpg" },
    ],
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
      { name: "Grilled lamb kofta", priceEur: 78, photo: "/samples/rami-lamb.jpg" },
      { name: "Fish sayadieh", priceEur: 86, photo: "/samples/rami-fish.jpg" },
      { name: "Mezze and fattoush", priceEur: 62, photo: "/samples/rami-mezze.jpg" },
    ],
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
      { name: "Caramel pork", priceEur: 70, photo: "/samples/linh-pork.jpg" },
      { name: "Beef pho", priceEur: 64, photo: "/samples/linh-pho.jpg" },
      { name: "Fresh summer rolls", priceEur: 58, photo: "/samples/linh-rolls.jpg" },
    ],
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
      { name: "Butter chicken", priceEur: 76, photo: "/samples/priya-chicken.jpg" },
      { name: "Lamb biryani", priceEur: 84, photo: "/samples/priya-biryani.jpg" },
      { name: "Palak paneer", priceEur: 68, photo: "/samples/priya-paneer.jpg" },
    ],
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
      { name: "Green curry", priceEur: 74, photo: "/samples/niran-curry.jpg" },
      { name: "Pad thai", priceEur: 66, photo: "/samples/niran-padthai.jpg" },
      { name: "Mango and sticky rice", priceEur: 54, photo: "/samples/niran-mango.jpg" },
    ],
  },
  {
    id: "helene",
    name: "Hélène Moreau",
    cuisine: "French",
    specialty: "Classic bistro cooking",
    zone: "Paris 7th",
    rating: 4.5,
    completedOrders: 48,
    dishes: [
      { name: "Duck confit", priceEur: 110, photo: "/samples/helene-duck.jpg" },
      { name: "Onion soup", priceEur: 58, photo: "/samples/helene-soup.jpg" },
      { name: "Beef bourguignon", priceEur: 96, photo: "/samples/helene-beef.jpg" },
    ],
  },
  {
    id: "giulia",
    name: "Giulia Romano",
    cuisine: "Italian",
    specialty: "Roman home cooking",
    zone: "Paris 5th",
    rating: 5,
    completedOrders: 36,
    dishes: [
      { name: "Cacio e pepe", priceEur: 68, photo: "/samples/giulia-cacio.jpg" },
      { name: "Saltimbocca", priceEur: 92, photo: "/samples/giulia-saltimbocca.jpg" },
      { name: "Seafood risotto", priceEur: 104, photo: "/samples/giulia-risotto.jpg" },
    ],
  },
  {
    id: "yuna",
    name: "Yuna Park",
    cuisine: "Korean",
    specialty: "Seoul home cooking",
    zone: "Paris 4th",
    rating: 5,
    completedOrders: 29,
    dishes: [
      { name: "Bibimbap", priceEur: 64, photo: "/samples/yuna-bibimbap.jpg" },
      { name: "Bulgogi", priceEur: 78, photo: "/samples/yuna-bulgogi.jpg" },
      { name: "Kimchi stew", priceEur: 58, photo: "/samples/yuna-stew.jpg" },
    ],
  },
  {
    id: "elena",
    name: "Elena Papadakis",
    cuisine: "Greek",
    specialty: "Island Greek cooking",
    zone: "Paris 14th",
    rating: 4.5,
    completedOrders: 33,
    dishes: [
      { name: "Moussaka", priceEur: 74, photo: "/samples/elena-moussaka.jpg" },
      { name: "Chicken souvlaki", priceEur: 66, photo: "/samples/elena-souvlaki.jpg" },
      { name: "Grilled sea bream", priceEur: 88, photo: "/samples/elena-fish.jpg" },
    ],
  },
  {
    id: "diego",
    name: "Diego Navarro",
    cuisine: "Spanish",
    specialty: "Spanish family cooking",
    zone: "Paris 8th",
    rating: 4.5,
    completedOrders: 31,
    dishes: [
      { name: "Seafood paella", priceEur: 112, photo: "/samples/diego-paella.jpg" },
      { name: "Tortilla española", priceEur: 54, photo: "/samples/diego-tortilla.jpg" },
      { name: "Gambas al ajillo", priceEur: 70, photo: "/samples/diego-gambas.jpg" },
    ],
  },
  {
    id: "amira",
    name: "Amira Benali",
    cuisine: "Moroccan",
    specialty: "Moroccan home cooking",
    zone: "Paris 20th",
    rating: 5,
    completedOrders: 26,
    dishes: [
      { name: "Chicken tagine", priceEur: 76, photo: "/samples/amira-tagine.jpg" },
      { name: "Couscous royal", priceEur: 86, photo: "/samples/amira-couscous.jpg" },
      { name: "Vegetable pastilla", priceEur: 80, photo: "/samples/amira-pastilla.jpg" },
    ],
  },
  {
    id: "mei",
    name: "Mei Chen",
    cuisine: "Chinese",
    specialty: "Sichuan home cooking",
    zone: "Paris 12th",
    rating: 4.5,
    completedOrders: 38,
    dishes: [
      { name: "Mapo tofu", priceEur: 60, photo: "/samples/mei-mapo.jpg" },
      { name: "Pork dumplings", priceEur: 56, photo: "/samples/mei-dumplings.jpg" },
      { name: "Soy-braised pork", priceEur: 82, photo: "/samples/mei-pork.jpg" },
    ],
  },
  {
    id: "emre",
    name: "Emre Yilmaz",
    cuisine: "Turkish",
    specialty: "Anatolian cooking",
    zone: "Paris 17th",
    rating: 5,
    completedOrders: 22,
    dishes: [
      { name: "Adana kebab", priceEur: 74, photo: "/samples/emre-adana.jpg" },
      { name: "Manti", priceEur: 68, photo: "/samples/emre-manti.jpg" },
      { name: "Grilled sea bass", priceEur: 98, photo: "/samples/emre-bass.jpg" },
    ],
  },
  {
    id: "ines",
    name: "Inés Quispe",
    cuisine: "Peruvian",
    specialty: "Peruvian home cooking",
    zone: "Paris 9th",
    rating: 5,
    completedOrders: 19,
    dishes: [
      { name: "Lomo saltado", priceEur: 84, photo: "/samples/ines-lomo.jpg" },
      { name: "Ceviche", priceEur: 90, photo: "/samples/ines-ceviche.jpg" },
      { name: "Ají de gallina", priceEur: 72, photo: "/samples/ines-aji.jpg" },
    ],
  },
  {
    id: "sara",
    name: "Sara Bekele",
    cuisine: "Ethiopian",
    specialty: "Ethiopian home cooking",
    zone: "Paris 19th",
    rating: 4.5,
    completedOrders: 17,
    dishes: [
      { name: "Doro wat", priceEur: 70, photo: "/samples/sara-doro.jpg" },
      { name: "Misir wat", priceEur: 52, photo: "/samples/sara-misir.jpg" },
      { name: "Kitfo", priceEur: 94, photo: "/samples/sara-kitfo.jpg" },
    ],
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
  {
    id: "julien-helene",
    cookId: "helene",
    author: "Julien",
    rating: 5,
    comment: "The bourguignon tasted slow-cooked, and Hélène kept the evening easy.",
  },
  {
    id: "nina-giulia",
    cookId: "giulia",
    author: "Nina",
    rating: 5,
    comment: "The cacio e pepe was exactly what we wanted at home. Simple and generous.",
  },
  {
    id: "adam-yuna",
    cookId: "yuna",
    author: "Adam",
    rating: 5,
    comment: "The bulgogi was sweet and savory, and the table felt looked after.",
  },
  {
    id: "marc-elena",
    cookId: "elena",
    author: "Marc",
    rating: 4,
    comment: "The moussaka was comforting. Elena worked calmly in a small kitchen.",
  },
  {
    id: "paul-diego",
    cookId: "diego",
    author: "Paul",
    rating: 5,
    comment: "The paella filled the apartment with saffron. Guests stayed at the table.",
  },
  {
    id: "lina-amira",
    cookId: "amira",
    author: "Lina",
    rating: 5,
    comment: "The tagine was fragrant, and the couscous was enough for a long dinner.",
  },
  {
    id: "antoine-mei",
    cookId: "mei",
    author: "Antoine",
    rating: 4,
    comment: "The mapo tofu had heat without hiding the flavor. Homemade, not restaurant-loud.",
  },
  {
    id: "sophie-emre",
    cookId: "emre",
    author: "Sophie",
    rating: 5,
    comment: "The kebab was charred and juicy. Emre left the kitchen as he found it.",
  },
  {
    id: "david-ines",
    cookId: "ines",
    author: "David",
    rating: 5,
    comment: "The ceviche was bright, and the lomo saltado made the night feel festive.",
  },
  {
    id: "louise-sara",
    cookId: "sara",
    author: "Louise",
    rating: 5,
    comment: "We ate with injera and stayed talking. Sara's doro wat was the center of it.",
  },
];

export const sampleCuisines = [...new Set(sampleCooks.map((cook) => cook.cuisine))];

export const sampleZones = [...new Set(sampleCooks.map((cook) => cook.zone))];

export const priceBounds = { min: 50, max: 120 };

const blockedDayOffsets: Record<string, number[]> = {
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

export function sampleCookById(id: string) {
  return sampleCooks.find((cook) => cook.id === id) ?? null;
}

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
