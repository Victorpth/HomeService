"use client";

import { useActionState } from "react";

import { applyToCook, type ApplyState } from "@/app/apply/actions";
import {
  alertClassName,
  fieldClassName,
  primaryButtonClassName,
  surfaceClassName,
  textareaClassName,
} from "@/components/styles";
import { useI18n } from "@/components/i18n/locale-provider";
import { cuisineOrigins } from "@/lib/cook-application";
import { cuisineLabelFor } from "@/lib/i18n/copy";

export function ApplyForm() {
  const [state, formAction, pending] = useActionState<ApplyState | null, FormData>(
    applyToCook,
    null,
  );
  const { copy } = useI18n();

  return (
    <form action={formAction} className={`flex flex-col gap-6 ${surfaceClassName} p-6`}>
      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="bio">
        {copy.bioEnglish}
        <textarea
          id="bio"
          name="bio"
          required
          minLength={20}
          maxLength={1000}
          className={textareaClassName}
        />
      </label>
      {state?.fieldErrors?.bio ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.bio}
        </p>
      ) : null}

      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="bioZh">
        {copy.bioChinese}
        <textarea
          id="bioZh"
          name="bioZh"
          required
          minLength={20}
          maxLength={1000}
          className={textareaClassName}
        />
      </label>
      {state?.fieldErrors?.bioZh ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.bioZh}
        </p>
      ) : null}

      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="specialties">
        {copy.specialtiesEnglish}
        <input
          id="specialties"
          name="specialties"
          type="text"
          required
          minLength={2}
          maxLength={120}
          className={fieldClassName}
        />
      </label>
      {state?.fieldErrors?.specialties ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.specialties}
        </p>
      ) : null}

      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="specialtiesZh">
        {copy.specialtiesChinese}
        <input
          id="specialtiesZh"
          name="specialtiesZh"
          type="text"
          required
          minLength={2}
          maxLength={120}
          className={fieldClassName}
        />
      </label>
      {state?.fieldErrors?.specialtiesZh ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.specialtiesZh}
        </p>
      ) : null}

      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="cuisineOrigin">
        {copy.cuisine}
        <select
          id="cuisineOrigin"
          name="cuisineOrigin"
          required
          defaultValue=""
          className={fieldClassName}
        >
          <option value="" disabled>
            {copy.selectCuisine}
          </option>
          {cuisineOrigins.map((cuisine) => (
            <option key={cuisine.value} value={cuisine.value}>
              {cuisineLabelFor(copy, cuisine.value)}
            </option>
          ))}
        </select>
      </label>
      {state?.fieldErrors?.cuisineOrigin ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.cuisineOrigin}
        </p>
      ) : null}

      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="zone">
        {copy.area}
        <input
          id="zone"
          name="zone"
          type="text"
          required
          minLength={2}
          maxLength={80}
          className={fieldClassName}
        />
      </label>
      {state?.fieldErrors?.zone ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.zone}
        </p>
      ) : null}

      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="basePrice">
        {copy.basePriceEur}
        <input
          id="basePrice"
          name="basePrice"
          type="number"
          required
          min={1}
          max={10000}
          step={1}
          className={fieldClassName}
        />
      </label>
      {state?.fieldErrors?.basePrice ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.basePrice}
        </p>
      ) : null}

      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="photos">
        {copy.photosRange}
        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          required
          className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-navy file:px-4 file:py-2 file:text-sm file:font-medium file:text-paper"
        />
      </label>
      {state?.fieldErrors?.photos ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.photos}
        </p>
      ) : null}

      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="cv">
        {copy.cvPdf}
        <input
          id="cv"
          name="cv"
          type="file"
          accept="application/pdf"
          required
          className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-navy file:px-4 file:py-2 file:text-sm file:font-medium file:text-paper"
        />
      </label>
      {state?.fieldErrors?.cv ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.cv}
        </p>
      ) : null}

      {state?.message ? (
        <p className="text-sm text-ink" role="status">
          {state.message}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={primaryButtonClassName}>
        {pending ? copy.sending : copy.sendApplication}
      </button>
    </form>
  );
}
