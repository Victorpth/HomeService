import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { RequestForm } from "@/components/bookings/request-form";
import { CurrencySwitch } from "@/components/currency-switch";
import { FxNote } from "@/components/fx-note";
import { LoadingText } from "@/components/loading-text";
import { PageHeader, PageMain } from "@/components/page-header";
import { Stars } from "@/components/rating";
import { surfaceClassName, textLinkClassName } from "@/components/styles";
import { getLiveAccount } from "@/lib/auth";
import { dateKeyInParis } from "@/lib/calendar";
import { storagePublicUrl } from "@/lib/cook-application";
import { dishPageSize, isUuid, readCookProfile, readDish, readPage } from "@/lib/cook-profile";
import { fill } from "@/lib/i18n/config";
import { cuisineLabelFor, getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { localizedText } from "@/lib/localized-text";
import { getPriceView } from "@/lib/price-view";
import { displayForFour } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";

export default function PublicCookPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  return (
    <PageMain width="3xl">
      <Suspense fallback={<LoadingText />}>
        <PublicCook params={params} searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}

async function PublicCook({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { id } = await params;

  if (!isUuid(id)) {
    notFound();
  }

  await connection();
  const locale = await getLocale();
  const copy = getCopy(locale);
  const today = dateKeyInParis();
  const account = await getLiveAccount();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cooks")
    .select("id, full_name, bio, specialties, bio_zh, specialties_zh, cuisine_origin, zone, base_price_eur, photo_paths")
    .eq("id", id)
    .maybeSingle();
  const profile = data ? readCookProfile(data) : null;

  if (error) {
    return <p>{copy.couldNotLoadCook}</p>;
  }

  if (!profile) {
    notFound();
  }

  const page = readPage((await searchParams).page);
  const from = (page - 1) * dishPageSize;
  const {
    data: dishRows,
    error: dishError,
    count,
  } = await supabase
    .from("dishes")
    .select("id, cook_id, name, name_zh, photo_path, price_eur, created_at", { count: "exact" })
    .eq("cook_id", profile.id)
    .order("created_at", { ascending: false })
    .range(from, from + dishPageSize - 1);

  const reviewsResult = await supabase.rpc("cook_reviews", { target: profile.id });
  const reviews = readCookReviews(reviewsResult.data);

  if (dishError || reviewsResult.error || !reviews) {
    return <p>{copy.couldNotLoadCook}</p>;
  }

  const dishes = (dishRows ?? []).flatMap((row) => {
    const dish = readDish(row);
    return dish ? [dish] : [];
  });
  const photos = profile.photoPaths.flatMap((path) => {
    const url = storagePublicUrl("cook-photos", path);
    return url ? [url] : [];
  });
  const { data: menuRows } = await supabase
    .from("dishes")
    .select("id, name, name_zh, price_eur")
    .eq("cook_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(40);
  const menu = (menuRows ?? []).flatMap((row) => {
    if (typeof row.id !== "string" || typeof row.name !== "string" || typeof row.price_eur !== "number") {
      return [];
    }

    return [{
      id: row.id,
      name: localizedText(locale, row.name, typeof row.name_zh === "string" ? row.name_zh : null),
      priceEur: row.price_eur,
    }];
  });
  const total = count ?? dishes.length;
  const hasNext = from + dishes.length < total;
  const { currency, rate } = await getPriceView();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={profile.fullName} description={cuisineLabelFor(copy, profile.cuisineOrigin)} />
      <p className="text-sm text-muted">{profile.zone}</p>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-copper">
          {displayForFour(profile.basePriceEur, currency, rate, locale)}
        </p>
        <CurrencySwitch tone="price" />
      </div>
      <FxNote />
      <p className="whitespace-pre-wrap">{localizedText(locale, profile.bio, profile.bioZh)}</p>
      <p>{localizedText(locale, profile.specialties, profile.specialtiesZh)}</p>
      {account.status === "ok" && account.profile.role === "host" ? (
        <RequestForm cookId={profile.id} cookZone={profile.zone} today={today} dishes={menu} />
      ) : account.status === "anonymous" ? (
        <section className={`flex flex-col gap-3 ${surfaceClassName} p-6`}>
          <h2 className="text-xl font-semibold text-navy">{copy.requestThisCook}</h2>
          <Link href="/login" className={`text-sm ${textLinkClassName}`}>
            {copy.loginHostRequest}
          </Link>
        </section>
      ) : account.status === "ok" && account.profile.id === profile.id ? (
        <p className="text-sm text-muted">{copy.hostsRequestYou}</p>
      ) : (
        <p className="text-sm text-muted">{copy.onlyHost}</p>
      )}
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-navy">{copy.reviews}</h2>
        {reviews.length === 0 ? (
          <p>{copy.noReviews}</p>
        ) : (
          <ul className="grid gap-3">
            {reviews.map((review) => (
              <li key={review.id} className={`flex flex-col gap-2 ${surfaceClassName} p-5`}>
                <Stars value={review.rating} />
                <p className="text-sm leading-6 text-ink">{review.comment}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      {photos.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((url, index) => (
            <li key={url}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={fill(copy.photoN, { n: index + 1 })}
                className="aspect-square w-full rounded-lg object-cover"
              />
            </li>
          ))}
        </ul>
      ) : null}
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-navy">{copy.dishes}</h2>
        {dishes.length === 0 ? (
          <p>{page === 1 ? copy.noDishes : copy.noDishesPage}</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {dishes.map((dish) => {
              const photoUrl = storagePublicUrl("dish-photos", dish.photoPath);
              const dishName = localizedText(locale, dish.name, dish.nameZh);

              return (
                <li
                  key={dish.id}
                  className={`flex flex-col gap-3 ${surfaceClassName} p-5`}
                >
                  {photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photoUrl}
                      alt={dishName}
                      className="aspect-video w-full rounded-lg object-cover"
                    />
                  ) : null}
                  <h3 className="text-lg font-semibold text-navy">{dishName}</h3>
                  <p className="text-sm font-medium text-copper">
                    {displayForFour(dish.priceEur, currency, rate, locale)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
        {page > 1 || hasNext ? (
          <div className="flex gap-4 text-sm">
            {page > 1 ? (
              <Link
                href={page === 2 ? `/cooks/${profile.id}` : `/cooks/${profile.id}?page=${page - 1}`}
                className={textLinkClassName}
              >
                {copy.previous}
              </Link>
            ) : null}
            {hasNext ? (
              <Link
                href={`/cooks/${profile.id}?page=${page + 1}`}
                className={textLinkClassName}
              >
                {copy.next}
              </Link>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}

function readCookReviews(value: unknown) {
  if (!Array.isArray(value)) {
    return null;
  }

  const reviews: { id: string; rating: number; comment: string }[] = [];

  for (const item of value) {
    if (!item || typeof item !== "object") {
      return null;
    }

    const row = item as Record<string, unknown>;
    const rating = typeof row.rating === "number" ? row.rating : Number(row.rating);

    if (
      typeof row.id !== "string" ||
      typeof row.comment !== "string" ||
      !Number.isFinite(rating)
    ) {
      return null;
    }

    reviews.push({ id: row.id, rating, comment: row.comment });
  }

  return reviews;
}
