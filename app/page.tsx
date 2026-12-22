import { connection } from "next/server";
import { Suspense } from "react";

import { CookShowcase } from "@/components/home/cook-showcase";
import { HomeFallback } from "@/components/home/home-fallback";
import { PlatformKpis } from "@/components/home/platform-kpis";
import { Stars } from "@/components/rating";
import { surfaceClassName } from "@/components/styles";
import { getAccountLinks } from "@/lib/account-nav";
import { readCatalogReviews, readListedCooks, suspendedCatalogKeys } from "@/lib/catalog";
import { dateKeyInParis } from "@/lib/calendar";
import { getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { localizeReview } from "@/lib/i18n/samples-zh";
import { platformKpis } from "@/lib/kpis";
import { readPlatformFacts } from "@/lib/platform-facts";
import { zonesFromCooks } from "@/lib/sample-cooks";

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<HomeFallback />}>
        <Home searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const locale = await getLocale();
  const copy = getCopy(locale);
  const requested = readQuery((await searchParams).city);
  const [cooks, reviews, hiddenIds, links, facts] = await Promise.all([
    readListedCooks(),
    readCatalogReviews(),
    suspendedCatalogKeys(),
    getAccountLinks(),
    readPlatformFacts(),
  ]);
  const zones = zonesFromCooks(cooks);
  const city = zones.includes(requested) ? requested : (zones[0] ?? "Paris");
  const hidden = new Set(hiddenIds);
  const highlights = cooks
    .filter((cook) => !hidden.has(cook.id))
    .flatMap((cook) => {
      const review = reviews.find((item) => item.cookId === cook.id);
      return review ? [{ review: localizeReview(review, locale), cook }] : [];
    })
    .slice(0, 4);

  const steps = [
    { title: copy.stepFind, body: copy.stepFindBody },
    { title: copy.stepBook, body: copy.stepBookBody },
    { title: copy.stepEnjoy, body: copy.stepEnjoyBody },
  ];

  return (
    <>
      {cooks.length === 0 ? (
        <p className="px-6 py-12 text-sm text-muted">{copy.couldNotLoadCatalog}</p>
      ) : (
        <CookShowcase
          key={city}
          today={dateKeyInParis()}
          links={links}
          city={city}
          cooks={cooks}
          hiddenIds={hiddenIds}
        />
      )}

      <PlatformKpis
        data={platformKpis(cooks, hiddenIds, {
          today: dateKeyInParis(),
          createdAtById: facts.createdAtById,
          finishedMeals: facts.finishedMeals,
        })}
      />

      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-20">
        <div className="flex max-w-xl flex-col gap-2">
          <h2 className="text-3xl font-semibold tracking-tight text-navy">{copy.recentReviews}</h2>
          <span className="h-0.5 w-10 bg-copper" aria-hidden="true" />
          <p className="text-sm text-muted">{copy.exampleNotes}</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {highlights.map(({ review, cook }) => (
            <li
              key={review.id}
              className={`${surfaceClassName} flex flex-col gap-3 p-6 transition duration-200 motion-safe:hover:-translate-y-1`}
            >
              <Stars value={review.rating} />
              <p className="text-base leading-7 text-ink">&ldquo;{review.comment}&rdquo;</p>
              <p className="text-sm text-muted">
                {review.author} · {cook.name}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 pb-20">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl font-semibold tracking-tight text-navy">{copy.howItWorks}</h2>
          <span className="h-0.5 w-10 bg-copper" aria-hidden="true" />
        </div>
        <ol className="grid gap-4 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className={`${surfaceClassName} flex flex-col gap-4 p-6 transition duration-200 motion-safe:hover:-translate-y-1`}
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-semibold text-paper">
                {index + 1}
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-semibold text-navy">{step.title}</h3>
                <p className="text-sm leading-6 text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function readQuery(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() ?? "";
}
