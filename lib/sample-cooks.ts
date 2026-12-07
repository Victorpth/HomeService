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
  bio: string;
  zone: string;
  rating: number;
  completedOrders: number;
  dishes: SampleDish[];
  profileHref?: string;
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
    id: "demo-anika",
    name: "Anika · Demo",
    cuisine: "Indian",
    specialty: "Butter chicken for a small table",
    bio: "This is the demo cook. I cook the Indian dishes from my real profile, so a host can book me during the presentation.",
    zone: "Paris",
    rating: 4.5,
    completedOrders: 18,
    profileHref: "/cooks/28254ceb-0d20-4715-ae80-cd54f58d3d30",
    dishes: [
      { name: "Butter chicken", priceEur: 68, photo: "/samples/priya-chicken.jpg" },
      { name: "Lamb biryani", priceEur: 74, photo: "/samples/priya-biryani.jpg" },
      { name: "Palak paneer", priceEur: 58, photo: "/samples/priya-paneer.jpg" },
    ],
  },
  {
    id: "camille",
    name: "Camille Laurent",
    cuisine: "French",
    specialty: "Seasonal French cooking",
    bio: "I taught history for thirty years and retired last spring. I have cooked for my family since I was twelve, and I like having a full table again.",
    zone: "Paris",
    rating: 4.8,
    completedOrders: 62,
    dishes: [
      { name: "Herb roast chicken", priceEur: 63, photo: "/samples/camille-chicken.jpg" },
      { name: "Sole meunière", priceEur: 67, photo: "/samples/camille-sole.jpg" },
      { name: "Ratatouille tart", priceEur: 51, photo: "/samples/camille-tart.jpg" },
    ],
  },
  {
    id: "marco",
    name: "Marco Bellini",
    cuisine: "Italian",
    specialty: "Handmade pasta",
    bio: "I am a student in architecture. I grew up making pasta on Sundays, and I cook for hosts on the evenings I am not in the studio.",
    zone: "Paris",
    rating: 4.6,
    completedOrders: 51,
    dishes: [
      { name: "Tagliatelle al ragù", priceEur: 55, photo: "/samples/marco-pasta.jpg" },
      { name: "Osso buco", priceEur: 64, photo: "/samples/marco-osso.jpg" },
      { name: "Lemon ricotta ravioli", priceEur: 58, photo: "/samples/marco-ravioli.jpg" },
    ],
  },
  {
    id: "aiko",
    name: "Aiko Tanaka",
    cuisine: "Japanese",
    specialty: "Home-style Japanese",
    bio: "I work in a bookshop during the day. I have cooked Japanese food at home since I left Tokyo eight years ago, mostly for friends who ask to stay for dinner.",
    zone: "Paris",
    rating: 4.7,
    completedOrders: 34,
    dishes: [
      { name: "Miso glazed salmon", priceEur: 66, photo: "/samples/aiko-salmon.jpg" },
      { name: "Chicken karaage", priceEur: 56, photo: "/samples/aiko-karaage.jpg" },
      { name: "Vegetable donburi", priceEur: 52, photo: "/samples/aiko-donburi.jpg" },
    ],
  },
  {
    id: "sofia",
    name: "Sofia Reyes",
    cuisine: "Mexican",
    specialty: "Family Mexican cooking",
    bio: "I am a nurse, and I cook on my days off. My grandmother taught me in Mexico City, and I still follow her recipes.",
    zone: "Paris",
    rating: 4.4,
    completedOrders: 44,
    dishes: [
      { name: "Slow-cooked pork tacos", priceEur: 53, photo: "/samples/sofia-tacos.jpg" },
      { name: "Chicken mole", priceEur: 61, photo: "/samples/sofia-mole.jpg" },
      { name: "Street-style elote", priceEur: 47, photo: "/samples/sofia-elote.jpg" },
    ],
  },
  {
    id: "rami",
    name: "Rami Haddad",
    cuisine: "Lebanese",
    specialty: "Family Lebanese cooking",
    bio: "I am an engineering student. My parents cooked every Sunday, and I started helping as soon as I could reach the counter. I cook between classes.",
    zone: "Lyon",
    rating: 4.6,
    completedOrders: 41,
    dishes: [
      { name: "Grilled lamb kofta", priceEur: 59, photo: "/samples/rami-lamb.jpg" },
      { name: "Fish sayadieh", priceEur: 63, photo: "/samples/rami-fish.jpg" },
      { name: "Mezze and fattoush", priceEur: 50, photo: "/samples/rami-mezze.jpg" },
    ],
  },
  {
    id: "linh",
    name: "Linh Pham",
    cuisine: "Vietnamese",
    specialty: "Home-style Vietnamese",
    bio: "I study graphic design. I have been serious about cooking since I was sixteen, when I started making dinner for my brother after school.",
    zone: "Lyon",
    rating: 4.8,
    completedOrders: 27,
    dishes: [
      { name: "Caramel pork", priceEur: 54, photo: "/samples/linh-pork.jpg" },
      { name: "Beef pho", priceEur: 51, photo: "/samples/linh-pho.jpg" },
      { name: "Fresh summer rolls", priceEur: 47, photo: "/samples/linh-rolls.jpg" },
    ],
  },
  {
    id: "priya",
    name: "Priya Shah",
    cuisine: "Indian",
    specialty: "North Indian home cooking",
    bio: "I retired from the pharmacy two years ago. I have cooked every day for most of my life, and I missed having people to feed.",
    zone: "Lyon",
    rating: 4.2,
    completedOrders: 39,
    dishes: [
      { name: "Butter chicken", priceEur: 58, photo: "/samples/priya-chicken.jpg" },
      { name: "Lamb biryani", priceEur: 62, photo: "/samples/priya-biryani.jpg" },
      { name: "Palak paneer", priceEur: 53, photo: "/samples/priya-paneer.jpg" },
    ],
  },
  {
    id: "niran",
    name: "Niran Somsak",
    cuisine: "Thai",
    specialty: "Bangkok home cooking",
    bio: "I wait tables four nights a week. On the other days I cook at home for hosts. I learned in my mother's kitchen in Bangkok and never really stopped.",
    zone: "Lyon",
    rating: 4.7,
    completedOrders: 23,
    dishes: [
      { name: "Green curry", priceEur: 56, photo: "/samples/niran-curry.jpg" },
      { name: "Pad thai", priceEur: 52, photo: "/samples/niran-padthai.jpg" },
      { name: "Mango and sticky rice", priceEur: 45, photo: "/samples/niran-mango.jpg" },
    ],
  },
  {
    id: "helene",
    name: "Hélène Moreau",
    cuisine: "French",
    specialty: "Classic bistro cooking",
    bio: "I spent fifteen years in restaurant kitchens and left to cook in people's homes. I like the quieter pace, and the fact that I meet the people who eat.",
    zone: "Paris",
    rating: 4.9,
    completedOrders: 48,
    dishes: [
      { name: "Duck confit", priceEur: 77, photo: "/samples/helene-duck.jpg" },
      { name: "Onion soup", priceEur: 47, photo: "/samples/helene-soup.jpg" },
      { name: "Beef bourguignon", priceEur: 69, photo: "/samples/helene-beef.jpg" },
    ],
  },
  {
    id: "giulia",
    name: "Giulia Romano",
    cuisine: "Italian",
    specialty: "Roman home cooking",
    bio: "I am studying literature. Cooking is how I paid attention as a child in Rome, and it is still how I spend a free evening.",
    zone: "Paris",
    rating: 4.3,
    completedOrders: 36,
    dishes: [
      { name: "Cacio e pepe", priceEur: 53, photo: "/samples/giulia-cacio.jpg" },
      { name: "Saltimbocca", priceEur: 67, photo: "/samples/giulia-saltimbocca.jpg" },
      { name: "Seafood risotto", priceEur: 73, photo: "/samples/giulia-risotto.jpg" },
    ],
  },
  {
    id: "yuna",
    name: "Yuna Park",
    cuisine: "Korean",
    specialty: "Seoul home cooking",
    bio: "I am a music student. I started cooking for myself when I arrived here, and it turned into the part of the week I look forward to.",
    zone: "Bordeaux",
    rating: 4.5,
    completedOrders: 29,
    dishes: [
      { name: "Bibimbap", priceEur: 51, photo: "/samples/yuna-bibimbap.jpg" },
      { name: "Bulgogi", priceEur: 59, photo: "/samples/yuna-bulgogi.jpg" },
      { name: "Kimchi stew", priceEur: 47, photo: "/samples/yuna-stew.jpg" },
    ],
  },
  {
    id: "elena",
    name: "Elena Papadakis",
    cuisine: "Greek",
    specialty: "Island Greek cooking",
    bio: "I used to run a small café. I closed it, and I now cook for families at home. Greek food is what I know by heart.",
    zone: "Bordeaux",
    rating: 4.8,
    completedOrders: 33,
    dishes: [
      { name: "Moussaka", priceEur: 56, photo: "/samples/elena-moussaka.jpg" },
      { name: "Chicken souvlaki", priceEur: 52, photo: "/samples/elena-souvlaki.jpg" },
      { name: "Grilled sea bream", priceEur: 64, photo: "/samples/elena-fish.jpg" },
    ],
  },
  {
    id: "diego",
    name: "Diego Navarro",
    cuisine: "Spanish",
    specialty: "Spanish family cooking",
    bio: "I work in a wine shop. I have cooked Spanish food since I was a teenager helping my father on Sundays, and I still do it the same way.",
    zone: "Bordeaux",
    rating: 4.4,
    completedOrders: 31,
    dishes: [
      { name: "Seafood paella", priceEur: 78, photo: "/samples/diego-paella.jpg" },
      { name: "Tortilla española", priceEur: 45, photo: "/samples/diego-tortilla.jpg" },
      { name: "Gambas al ajillo", priceEur: 54, photo: "/samples/diego-gambas.jpg" },
    ],
  },
  {
    id: "amira",
    name: "Amira Benali",
    cuisine: "Moroccan",
    specialty: "Moroccan home cooking",
    bio: "I am finishing a degree in biology. I have cooked with my mother since I was small, and I take bookings around my classes.",
    zone: "Bordeaux",
    rating: 4.6,
    completedOrders: 26,
    dishes: [
      { name: "Chicken tagine", priceEur: 58, photo: "/samples/amira-tagine.jpg" },
      { name: "Couscous royal", priceEur: 63, photo: "/samples/amira-couscous.jpg" },
      { name: "Vegetable pastilla", priceEur: 60, photo: "/samples/amira-pastilla.jpg" },
    ],
  },
  {
    id: "mei",
    name: "Mei Chen",
    cuisine: "Chinese",
    specialty: "Sichuan home cooking",
    bio: "I am a translator, and I work from home. Cooking is what I do when the day is done. I learned from my father and have kept going for twenty years.",
    zone: "Lille",
    rating: 4.7,
    completedOrders: 38,
    dishes: [
      { name: "Mapo tofu", priceEur: 49, photo: "/samples/mei-mapo.jpg" },
      { name: "Pork dumplings", priceEur: 46, photo: "/samples/mei-dumplings.jpg" },
      { name: "Soy-braised pork", priceEur: 61, photo: "/samples/mei-pork.jpg" },
    ],
  },
  {
    id: "emre",
    name: "Emre Yilmaz",
    cuisine: "Turkish",
    specialty: "Anatolian cooking",
    bio: "I drive a delivery van in the morning. In the evening I cook. I grew up around a grill and started cooking for other people about five years ago.",
    zone: "Lille",
    rating: 4.3,
    completedOrders: 22,
    dishes: [
      { name: "Adana kebab", priceEur: 56, photo: "/samples/emre-adana.jpg" },
      { name: "Manti", priceEur: 53, photo: "/samples/emre-manti.jpg" },
      { name: "Grilled sea bass", priceEur: 70, photo: "/samples/emre-bass.jpg" },
    ],
  },
  {
    id: "ines",
    name: "Inés Quispe",
    cuisine: "Peruvian",
    specialty: "Peruvian home cooking",
    bio: "I am a student in hospitality. I have cooked since I could stand on a chair in my aunt's kitchen, and I want to keep doing it in people's homes.",
    zone: "Lille",
    rating: 4.9,
    completedOrders: 19,
    dishes: [
      { name: "Lomo saltado", priceEur: 62, photo: "/samples/ines-lomo.jpg" },
      { name: "Ceviche", priceEur: 66, photo: "/samples/ines-ceviche.jpg" },
      { name: "Ají de gallina", priceEur: 55, photo: "/samples/ines-aji.jpg" },
    ],
  },
  {
    id: "sara",
    name: "Sara Bekele",
    cuisine: "Ethiopian",
    specialty: "Ethiopian home cooking",
    bio: "I am retired from teaching primary school. I have cooked Ethiopian food for friends for years, and I finally have the time to do it properly.",
    zone: "Lille",
    rating: 4.2,
    completedOrders: 17,
    dishes: [
      { name: "Doro wat", priceEur: 54, photo: "/samples/sara-doro.jpg" },
      { name: "Misir wat", priceEur: 44, photo: "/samples/sara-misir.jpg" },
      { name: "Kitfo", priceEur: 68, photo: "/samples/sara-kitfo.jpg" },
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
  {
    id: "hugo-camille",
    cookId: "camille",
    author: "Hugo",
    rating: 5,
    comment: "She asked about allergies first. The chicken and the herbs were the best part of the night.",
  },
  {
    id: "ines-marco",
    cookId: "marco",
    author: "Inès",
    rating: 4,
    comment: "The pasta was simple and exactly seasoned. Marco left the kitchen cleaner than he found it.",
  },
  {
    id: "lucas-aiko",
    cookId: "aiko",
    author: "Lucas",
    rating: 5,
    comment: "The rice was glossy and the fish was timed. Quiet work, generous plates.",
  },
  {
    id: "maya-sofia",
    cookId: "sofia",
    author: "Maya",
    rating: 4,
    comment: "The tacos were bright and not too heavy. Sofia kept the evening moving.",
  },
  {
    id: "yanis-rami",
    cookId: "rami",
    author: "Yanis",
    rating: 4,
    comment: "The mezze came out in waves. We stayed at the table longer than planned.",
  },
  {
    id: "claire-linh",
    cookId: "linh",
    author: "Claire",
    rating: 5,
    comment: "The pork was glossy and the herbs were fresh. Linh explained each plate as she served it.",
  },
  {
    id: "mehdi-priya",
    cookId: "priya",
    author: "Mehdi",
    rating: 5,
    comment: "The butter chicken was mild enough for the children and still full of flavor.",
  },
  {
    id: "alice-niran",
    cookId: "niran",
    author: "Alice",
    rating: 4,
    comment: "The curry was fragrant and the rice was enough for six. Niran was calm in a busy kitchen.",
  },
  {
    id: "oscar-helene",
    cookId: "helene",
    author: "Oscar",
    rating: 5,
    comment: "The beef had cooked for hours. Hélène made a family dinner feel looked after.",
  },
  {
    id: "jade-giulia",
    cookId: "giulia",
    author: "Jade",
    rating: 4,
    comment: "The pasta was peppery and generous. Giulia chatted while the water boiled.",
  },
  {
    id: "kenji-yuna",
    cookId: "yuna",
    author: "Kenji",
    rating: 5,
    comment: "The bulgogi was sweet at the edges. Yuna set the table before we noticed.",
  },
  {
    id: "fatima-elena",
    cookId: "elena",
    author: "Fatima",
    rating: 5,
    comment: "The moussaka was warm and herb-heavy. Elena worked without rushing us.",
  },
  {
    id: "tom-diego",
    cookId: "diego",
    author: "Tom",
    rating: 4,
    comment: "The paella smelled of the coast. Diego kept checking the rice instead of the clock.",
  },
  {
    id: "nora-amira",
    cookId: "amira",
    author: "Nora",
    rating: 5,
    comment: "The tagine was fragrant and the couscous fed everyone twice.",
  },
  {
    id: "leo-mei",
    cookId: "mei",
    author: "Léo",
    rating: 5,
    comment: "The mapo tofu had a clean heat. Mei asked how spicy we wanted it before she started.",
  },
  {
    id: "camille-emre",
    cookId: "emre",
    author: "Camille",
    rating: 4,
    comment: "The grill marks were even and the bread was warm. Emre packed the leftovers without being asked.",
  },
  {
    id: "hugo-ines",
    cookId: "ines",
    author: "Hugo",
    rating: 4,
    comment: "The ceviche was sharp and cold. Inès turned a weeknight into a small party.",
  },
  {
    id: "amina-sara",
    cookId: "sara",
    author: "Amina",
    rating: 5,
    comment: "The doro wat was deep and slow. Sara showed us how to eat it with the injera.",
  },
  {
    id: "lea-anika",
    cookId: "demo-anika",
    author: "Léa",
    rating: 5,
    comment: "The butter chicken was exactly the home version. Anika left the kitchen tidy.",
  },
  {
    id: "samir-anika",
    cookId: "demo-anika",
    author: "Samir",
    rating: 4,
    comment: "Generous rice and a sauce that was not too sweet. Easy to share with four people.",
  },
];

export const sampleCuisines = [...new Set(sampleCooks.map((cook) => cook.cuisine))];

export const sampleZones = [...new Set(sampleCooks.map((cook) => cook.zone))];

export const priceBounds = { min: 40, max: 80 };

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

export function sampleCookById(id: string) {
  return sampleCooks.find((cook) => cook.id === id) ?? null;
}

export function topCooksInCity(city: string, limit = 4, hiddenIds: readonly string[] = []) {
  const hidden = new Set(hiddenIds);
  return sampleCooks
    .filter((cook) => cook.zone === city && !hidden.has(cook.id))
    .sort((left, right) => right.rating - left.rating || right.completedOrders - left.completedOrders)
    .slice(0, limit);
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
