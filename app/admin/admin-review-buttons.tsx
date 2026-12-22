"use client";

import { useActionState } from "react";

import {
  reviewAdminApplication,
  type AdminReviewState,
} from "@/app/admin/admin-review-actions";
import {
  alertClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
} from "@/components/styles";
import { useI18n } from "@/components/i18n/locale-provider";

export function AdminReviewButtons({ applicationId }: { applicationId: string }) {
  const [state, formAction, pending] = useActionState<AdminReviewState | null, FormData>(
    reviewAdminApplication,
    null,
  );
  const { copy } = useI18n();

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="applicationId" value={applicationId} />
      <div className="flex gap-3">
        <button
          type="submit"
          name="decision"
          value="approved"
          disabled={pending}
          className={primaryButtonClassName}
        >
          {copy.approve}
        </button>
        <button
          type="submit"
          name="decision"
          value="rejected"
          disabled={pending}
          className={secondaryButtonClassName}
        >
          {copy.reject}
        </button>
      </div>
      {state?.message ? (
        <p className={alertClassName} role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
