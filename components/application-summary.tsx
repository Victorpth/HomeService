import type { ReactNode } from "react";

import { surfaceClassName, textLinkClassName } from "@/components/styles";
import {
  photoPublicUrl,
  type CookApplicationView,
} from "@/lib/cook-application";
import { fill } from "@/lib/i18n/config";
import { cuisineLabelFor, getCopy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";
import { euroLabel } from "@/lib/pricing";

export async function ApplicationSummary({
  application,
  cvUrl,
  actions,
}: {
  application: CookApplicationView;
  cvUrl: string | null;
  actions?: ReactNode;
}) {
  const locale = await getLocale();
  const copy = getCopy(locale);
  const submitted = new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(application.createdAt));
  const photos = application.photoPaths.flatMap((path) => {
    const url = photoPublicUrl(path);
    return url ? [url] : [];
  });
  const status =
    application.status === "pending"
      ? copy.pending
      : application.status === "approved"
        ? copy.approved
        : copy.rejected;

  return (
    <article className={`flex flex-col gap-5 ${surfaceClassName} p-5 sm:p-6`}>
      {application.applicant ? (
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-navy">{application.applicant.fullName}</h2>
          <p className="text-sm text-muted">{application.applicant.email}</p>
        </div>
      ) : null}
      <p className="text-sm font-medium text-copper">{fill(copy.status, { status })}</p>
      <p className="text-sm text-muted">{fill(copy.submittedOn, { date: submitted })}</p>
      <dl className="grid gap-4 text-sm">
        <div className="flex flex-col gap-1">
          <dt className="text-muted">{copy.bioEnglish}</dt>
          <dd className="whitespace-pre-wrap">{application.bio}</dd>
        </div>
        {application.bioZh ? (
          <div className="flex flex-col gap-1">
            <dt className="text-muted">{copy.bioChinese}</dt>
            <dd className="whitespace-pre-wrap">{application.bioZh}</dd>
          </div>
        ) : null}
        <div className="flex flex-col gap-1">
          <dt className="text-muted">{copy.specialtiesEnglish}</dt>
          <dd>{application.specialties}</dd>
        </div>
        {application.specialtiesZh ? (
          <div className="flex flex-col gap-1">
            <dt className="text-muted">{copy.specialtiesChinese}</dt>
            <dd>{application.specialtiesZh}</dd>
          </div>
        ) : null}
        <div className="flex flex-col gap-1">
          <dt className="text-muted">{copy.cuisine}</dt>
          <dd>{cuisineLabelFor(copy, application.cuisineOrigin)}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-muted">{copy.area}</dt>
          <dd>{application.zone}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-muted">{copy.basePrice}</dt>
          <dd>{euroLabel(application.basePriceEur, locale)}</dd>
        </div>
      </dl>
      {photos.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2">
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
      {cvUrl ? (
        <a href={cvUrl} target="_blank" rel="noreferrer" className={`text-sm ${textLinkClassName}`}>
          {copy.viewCv}
        </a>
      ) : (
        <p className="text-sm">{copy.cvUnavailable}</p>
      )}
      {actions}
    </article>
  );
}
