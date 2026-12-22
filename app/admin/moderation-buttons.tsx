"use client";

import { useActionState } from "react";

import { setAccountSuspended, setReviewHidden, type ModerationState } from "@/app/admin/moderation-actions";
import {
  alertClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
} from "@/components/styles";
import { useI18n } from "@/components/i18n/locale-provider";

export function SuspendForm({
  targetId,
  catalogKey,
  suspended,
  suggestedReason,
}: {
  targetId?: string | null;
  catalogKey?: string | null;
  suspended: boolean;
  suggestedReason?: string;
}) {
  const [state, formAction, pending] = useActionState<ModerationState | null, FormData>(
    setAccountSuspended,
    null,
  );
  const { copy } = useI18n();

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {catalogKey ? (
        <input type="hidden" name="catalogKey" value={catalogKey} />
      ) : (
        <input type="hidden" name="targetId" value={targetId ?? ""} />
      )}
      {suspended ? (
        <button
          type="submit"
          name="decision"
          value="restore"
          disabled={pending}
          className={secondaryButtonClassName}
        >
          {copy.restore}
        </button>
      ) : (
        <>
          <label className="flex flex-col gap-2 text-sm text-ink">
            {copy.suspendWhy}
            <textarea
              name="reason"
              required
              minLength={2}
              maxLength={240}
              defaultValue={suggestedReason}
              className="min-h-16 rounded-lg border border-navy/15 bg-white px-3 py-2 text-ink outline-none focus:border-navy"
            />
          </label>
          <button
            type="submit"
            name="decision"
            value="suspend"
            disabled={pending}
            className={primaryButtonClassName}
          >
            {copy.suspend}
          </button>
        </>
      )}
      {state?.message ? (
        <p className={alertClassName} role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function ReviewVisibilityForm({
  reviewId,
  hidden,
}: {
  reviewId: string;
  hidden: boolean;
}) {
  const [state, formAction, pending] = useActionState<ModerationState | null, FormData>(
    setReviewHidden,
    null,
  );
  const { copy } = useI18n();

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="reviewId" value={reviewId} />
      <button
        type="submit"
        name="decision"
        value={hidden ? "show" : "hide"}
        disabled={pending}
        className={hidden ? secondaryButtonClassName : primaryButtonClassName}
      >
        {hidden ? copy.showAgain : copy.hideComment}
      </button>
      {state?.message ? (
        <p className={alertClassName} role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
