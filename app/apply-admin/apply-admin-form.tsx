"use client";

import { useActionState } from "react";

import { applyToAdmin, type AdminApplyState } from "@/app/apply-admin/actions";
import {
  alertClassName,
  primaryButtonClassName,
  surfaceClassName,
  textareaClassName,
} from "@/components/styles";
import { useI18n } from "@/components/i18n/locale-provider";

export function ApplyAdminForm() {
  const [state, formAction, pending] = useActionState<AdminApplyState | null, FormData>(
    applyToAdmin,
    null,
  );
  const { copy } = useI18n();

  return (
    <form action={formAction} className={`flex flex-col gap-6 ${surfaceClassName} p-6`}>
      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="reason">
        {copy.adminReason}
        <textarea
          id="reason"
          name="reason"
          required
          minLength={10}
          maxLength={500}
          className={textareaClassName}
        />
      </label>
      {state?.fieldErrors?.reason ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.reason}
        </p>
      ) : null}
      {state?.message ? (
        <p className={alertClassName} role="alert">
          {state.message}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={primaryButtonClassName}>
        {pending ? copy.sending : copy.sendAdminApplication}
      </button>
    </form>
  );
}
