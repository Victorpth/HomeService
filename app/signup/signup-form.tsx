"use client";

import { useActionState } from "react";

import { signup, type SignupState } from "@/app/signup/actions";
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

  return (
    <form action={formAction} className={`flex flex-col gap-6 ${surfaceClassName} p-6`}>
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm text-ink">How do you want to join?</legend>
        <RoleChoice
          value="host"
          title="Connect as a host"
          detail="Book a cook for a meal at home."
          defaultChecked={initialRole === "host"}
        />
        <RoleChoice
          value="cook"
          title="Connect as a cook"
          detail="Apply to cook at someone's home."
          defaultChecked={initialRole === "cook"}
        />
      </fieldset>
      {state?.fieldErrors?.accountRole ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.accountRole}
        </p>
      ) : null}
      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="fullName">
        Full name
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
        Email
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

      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="password">
        Password
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className={fieldClassName}
        />
      </label>
      {state?.fieldErrors?.password ? (
        <p className={alertClassName} role="alert">
          {state.fieldErrors.password}
        </p>
      ) : null}

      {state?.message ? (
        <p className="text-sm text-ink" role="status">
          {state.message}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={primaryButtonClassName}>
        {pending ? "Creating account…" : "Create account"}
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
