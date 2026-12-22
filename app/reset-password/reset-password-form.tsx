"use client";

import { useActionState, useState } from "react";

import { updatePassword, type ResetPasswordState } from "@/app/reset-password/actions";
import { PasswordField } from "@/components/password-field";
import { useI18n } from "@/components/i18n/locale-provider";
import { alertClassName, primaryButtonClassName, surfaceClassName } from "@/components/styles";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState<ResetPasswordState | null, FormData>(
    updatePassword,
    null,
  );
  const { copy } = useI18n();
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className={`flex flex-col gap-6 ${surfaceClassName} p-6`}>
      <PasswordField
        id="password"
        name="password"
        label={copy.newPassword}
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        showStrength
      />
      <p className="text-sm text-muted">{copy.passwordHint}</p>
      {state?.fieldErrors?.password ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.password}
        </p>
      ) : null}
      <PasswordField
        id="confirmPassword"
        name="confirmPassword"
        label={copy.confirmPassword}
        autoComplete="new-password"
      />
      {state?.fieldErrors?.confirmPassword ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.confirmPassword}
        </p>
      ) : null}
      {state?.message ? (
        <p className={alertClassName} role="alert">
          {state.message}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={primaryButtonClassName}>
        {pending ? copy.savingPassword : copy.savePassword}
      </button>
    </form>
  );
}
