import "server-only";

import { cuisineLabel, isCuisineOrigin, storagePublicUrl } from "@/lib/cook-application";
import { createClient } from "@/lib/supabase/server";
import {
  catalogReviewPageSize,
  type SampleCook,
  type SampleDish,
  type SampleReview,
} from "@/lib/sample-cooks";

const catalogCookLimit = 100;
const catalogReviewLimit = 500;

export async function suspendedCatalogKeys() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("suspended_catalog_keys");

  if (error || !Array.isArray(data)) {
    return [];
  }

  return data.filter((key): key is string => typeof key === "string");
}

export async function readListedCooks() {
  const catalog = await readCatalogCooks();
  const live = await readLiveCooks(catalog);
  return [...catalog, ...live];
}

export async function readCatalogCooks() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("catalog_cooks")
    .select(
      "sample_key, full_name, cuisine, zone, specialty, specialty_zh, bio, bio_zh, rating, completed_orders, profile_id, sort_order, catalog_dishes(name, name_zh, price_eur, photo, sort_order)",
    )
    .order("sort_order")
    .limit(catalogCookLimit);

  if (error || !Array.isArray(data)) {
    return [];
  }

  return data.flatMap((row) => {
    const cook = parseCook(row);
    return cook ? [cook] : [];
  });
}

export async function readCatalogCook(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("catalog_cooks")
    .select(
      "sample_key, full_name, cuisine, zone, specialty, specialty_zh, bio, bio_zh, rating, completed_orders, profile_id, sort_order, catalog_dishes(name, name_zh, price_eur, photo, sort_order)",
    )
    .eq("sample_key", id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return parseCook(data);
}

export async function readCatalogReviews() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("catalog_reviews")
    .select("review_key, catalog_key, author, rating, comment, comment_zh, sort_order")
    .order("sort_order")
    .limit(catalogReviewLimit);

  if (error || !Array.isArray(data)) {
    return [];
  }

  return data.flatMap((row) => {
    const review = parseReview(row);
    return review ? [review] : [];
  });
}

export async function readCatalogReviewsForCook(cookId: string, page: number) {
  const supabase = await createClient();
  const from = (page - 1) * catalogReviewPageSize;
  const { data, error, count } = await supabase
    .from("catalog_reviews")
    .select("review_key, catalog_key, author, rating, comment, comment_zh, sort_order", {
      count: "exact",
    })
    .eq("catalog_key", cookId)
    .order("sort_order")
    .range(from, from + catalogReviewPageSize - 1);

  if (error || !Array.isArray(data) || count === null) {
    return null;
  }

  const reviews = data.flatMap((row) => {
    const review = parseReview(row);
    return review ? [review] : [];
  });

  return { reviews, total: count };
}

function parseCook(value: unknown): SampleCook | null {
  if (!record(value)) {
    return null;
  }

  const rating = numberValue(value.rating);
  const completedOrders = integerValue(value.completed_orders);
  const dishes = parseDishes(value.catalog_dishes);

  if (
    typeof value.sample_key !== "string" ||
    typeof value.full_name !== "string" ||
    typeof value.cuisine !== "string" ||
    typeof value.zone !== "string" ||
    typeof value.specialty !== "string" ||
    typeof value.specialty_zh !== "string" ||
    typeof value.bio !== "string" ||
    typeof value.bio_zh !== "string" ||
    rating === null ||
    completedOrders === null ||
    dishes.length === 0
  ) {
    return null;
  }

  const profileId = typeof value.profile_id === "string" ? value.profile_id : null;

  return {
    id: value.sample_key,
    name: value.full_name,
    cuisine: value.cuisine,
    specialty: value.specialty,
    specialtyZh: value.specialty_zh,
    bio: value.bio,
    bioZh: value.bio_zh,
    zone: value.zone,
    rating,
    completedOrders,
    dishes,
    profileHref: profileId ? `/cooks/${profileId}` : undefined,
    demo: value.sample_key === "demo-anika",
  };
}

async function readLiveCooks(catalog: SampleCook[]) {
  const linked = new Set(
    catalog.flatMap((cook) => (cook.profileHref ? [cook.profileHref.replace("/cooks/", "")] : [])),
  );
  const supabase = await createClient();
  const listed = await supabase.rpc("public_listed_cooks");

  if (!listed.error && Array.isArray(listed.data)) {
    return listed.data.flatMap((row) => {
      const cook = parseLiveCook(row);
      return cook && !linked.has(cook.id) ? [cook] : [];
    });
  }

  const { data, error } = await supabase
    .from("cooks")
    .select(
      "id, full_name, bio, specialties, bio_zh, specialties_zh, cuisine_origin, zone, base_price_eur, photo_paths, dishes(name, name_zh, price_eur, photo_path)",
    )
    .limit(catalogCookLimit);

  if (error || !Array.isArray(data)) {
    return [];
  }

  const cooks = data.flatMap((row) => {
    const cook = parseLiveCook(row);
    return cook && !linked.has(cook.id) ? [cook] : [];
  });

  return Promise.all(cooks.map((cook) => withLiveRating(cook)));
}

async function withLiveRating(cook: SampleCook) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("cook_reviews", { target: cook.id });

  if (error || !Array.isArray(data) || data.length === 0) {
    return cook;
  }

  const ratings = data.flatMap((row) => {
    if (!record(row)) {
      return [];
    }

    const rating = numberValue(row.rating);
    return rating === null ? [] : [rating];
  });

  if (ratings.length === 0) {
    return cook;
  }

  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
  return { ...cook, rating: Math.round(average * 10) / 10 };
}

function parseLiveCook(value: unknown): SampleCook | null {
  if (!record(value) || typeof value.id !== "string") {
    return null;
  }

  const cuisine = liveCuisine(value.cuisine_origin);
  const photo = liveCover(value);
  const rating = numberValue(value.rating) ?? 0;
  const completedOrders = integerValue(value.completed_orders) ?? 0;
  const bookedDates = parseBookedDates(value.booked_dates);
  const bioZh = optionalText(value.bio_zh);
  const specialtyZh = optionalText(value.specialties_zh);

  if (
    typeof value.full_name !== "string" ||
    typeof value.bio !== "string" ||
    typeof value.specialties !== "string" ||
    typeof value.zone !== "string" ||
    !cuisine ||
    !photo
  ) {
    return null;
  }

  const dishes = parseLiveDishes(value.dishes, photo);
  const pricedDishes =
    dishes.length > 0
      ? dishes
      : integerValue(value.base_price_eur) === null
        ? []
        : [
            {
              name: value.specialties,
              nameZh: specialtyZh ?? value.specialties,
              priceEur: integerValue(value.base_price_eur) ?? 0,
              photo,
            },
          ];

  if (pricedDishes.length === 0) {
    return null;
  }

  return {
    id: value.id,
    name: value.full_name,
    cuisine,
    specialty: value.specialties,
    specialtyZh: specialtyZh ?? value.specialties,
    bio: value.bio,
    bioZh: bioZh ?? value.bio,
    zone: value.zone,
    rating,
    completedOrders,
    dishes: pricedDishes,
    profileHref: `/cooks/${value.id}`,
    bookedDates,
  };
}

function parseLiveDishes(value: unknown, fallbackPhoto: string): SampleDish[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (!record(item)) {
      return [];
    }

    const price = integerValue(item.price_eur);
    const photo =
      typeof item.photo_path === "string"
        ? (storagePublicUrl("dish-photos", item.photo_path) ?? fallbackPhoto)
        : fallbackPhoto;

    if (typeof item.name !== "string" || price === null) {
      return [];
    }

    return [
      {
        name: item.name,
        nameZh: optionalText(item.name_zh) ?? item.name,
        priceEur: price,
        photo,
      },
    ];
  });
}

function parseBookedDates(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item));
}

function liveCover(value: Record<string, unknown>) {
  const paths = Array.isArray(value.photo_paths) ? value.photo_paths : [];
  const first = paths.find((path): path is string => typeof path === "string");
  return first ? storagePublicUrl("cook-photos", first) : null;
}

function liveCuisine(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const labels: Record<string, string> = {
    french: "French",
    italian: "Italian",
    japanese: "Japanese",
    chinese: "Chinese",
    indian: "Indian",
    mexican: "Mexican",
    thai: "Thai",
    mediterranean: "Mediterranean",
    middle_eastern: "Middle Eastern",
    american: "American",
    other: "Other",
    lebanese: "Lebanese",
    vietnamese: "Vietnamese",
  };

  if (labels[value]) {
    return labels[value];
  }

  return isCuisineOrigin(value) ? cuisineLabel(value) : null;
}

function optionalText(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function parseDishes(value: unknown): SampleDish[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .flatMap((item) => {
      if (!record(item)) {
        return [];
      }

      const price = integerValue(item.price_eur);
      const sort = integerValue(item.sort_order);
      if (
        typeof item.name !== "string" ||
        typeof item.name_zh !== "string" ||
        typeof item.photo !== "string" ||
        price === null ||
        sort === null
      ) {
        return [];
      }

      return [{ name: item.name, nameZh: item.name_zh, priceEur: price, photo: item.photo, sort }];
    })
    .sort((left, right) => left.sort - right.sort)
    .map((dish) => ({
      name: dish.name,
      nameZh: dish.nameZh,
      priceEur: dish.priceEur,
      photo: dish.photo,
    }));
}

function parseReview(value: unknown): SampleReview | null {
  if (!record(value)) {
    return null;
  }

  const rating = integerValue(value.rating);
  if (
    typeof value.review_key !== "string" ||
    typeof value.catalog_key !== "string" ||
    typeof value.author !== "string" ||
    typeof value.comment !== "string" ||
    typeof value.comment_zh !== "string" ||
    rating === null ||
    rating < 1 ||
    rating > 5
  ) {
    return null;
  }

  return {
    id: value.review_key,
    cookId: value.catalog_key,
    author: value.author,
    rating,
    comment: value.comment,
    commentZh: value.comment_zh,
  };
}

function record(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function numberValue(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

function integerValue(value: unknown) {
  const number = numberValue(value);
  return number !== null && Number.isInteger(number) ? number : null;
}
