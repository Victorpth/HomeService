"use client";

import { useActionState, useState } from "react";

import { signup, type SignupState } from "@/app/signup/actions";
import { PasswordField } from "@/components/password-field";
import { useI18n } from "@/components/i18n/locale-provider";
import {
  alertClassName,
  fieldClassName,
  primaryButtonClassName,
  surfaceClassName,
} from "@/components/styles";

export function SignupForm({ initialRole }: { initialRole?: "host" | "cook" }) {
  const [state, formAction, pending] = useActionState<SignupState | null, FormData>(
    signup,
    null,
  );
  const { copy } = useI18n();
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className={`flex flex-col gap-6 ${surfaceClassName} p-6`}>
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm text-ink">{copy.howJoin}</legend>
        <RoleChoice
          value="host"
          title={copy.connectHost}
          detail={copy.hostDetail}
          defaultChecked={initialRole === "host"}
        />
        <RoleChoice
          value="cook"
          title={copy.connectCook}
          detail={copy.cookDetail}
          defaultChecked={initialRole === "cook"}
        />
      </fieldset>
      {state?.fieldErrors?.accountRole ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.accountRole}
        </p>
      ) : null}
      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="fullName">
        {copy.fullName}
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          className={fieldClassName}
        />
      </label>
      {state?.fieldErrors?.fullName ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.fullName}
        </p>
      ) : null}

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

      <PasswordField
        id="password"
        name="password"
        label={copy.password}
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
        <p className="text-sm text-ink" role="status">
          {state.message}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={primaryButtonClassName}>
        {pending ? copy.creatingAccount : copy.createAccountBtn}
      </button>
    </form>
  );
}

function RoleChoice({
  value,
  title,
  detail,
  defaultChecked,
}: {
  value: "host" | "cook";
  title: string;
  detail: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex cursor-pointer flex-col gap-1 rounded-xl border border-navy/15 px-4 py-3 has-[:checked]:border-navy has-[:checked]:bg-paper">
      <span className="flex items-center gap-3 text-sm font-medium text-navy">
        <input
          type="radio"
          name="accountRole"
          value={value}
          defaultChecked={defaultChecked}
          required
          className="accent-navy"
        />
        {title}
      </span>
      <span className="pl-7 text-sm text-muted">{detail}</span>
    </label>
  );
}
