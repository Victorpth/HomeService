"use client";

import { useActionState } from "react";

import {
  requestPasswordReset,
  type ForgotPasswordState,
} from "@/app/forgot-password/actions";
import { useI18n } from "@/components/i18n/locale-provider";
import {
  alertClassName,
  fieldClassName,
  primaryButtonClassName,
  surfaceClassName,
} from "@/components/styles";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<ForgotPasswordState | null, FormData>(
    requestPasswordReset,
    null,
  );
  const { copy } = useI18n();

  return (
    <form action={formAction} className={`flex flex-col gap-6 ${surfaceClassName} p-6`}>
      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="email">
        {copy.email}
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={fieldClassName}
        />
      </label>
      {state?.fieldErrors?.email ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.email}
        </p>
      ) : null}
      {state?.message ? (
        <p className="text-sm text-ink" role="status">
          {state.message}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={primaryButtonClassName}>
        {pending ? copy.sending : copy.sendResetLink}
      </button>
    </form>
  );
}
