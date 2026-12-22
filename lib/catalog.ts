import "server-only";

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
  };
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
