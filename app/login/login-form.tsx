"use client";

import { useActionState } from "react";

import { login, type LoginState } from "@/app/login/actions";
import {
  alertClassName,
  fieldClassName,
  primaryButtonClassName,
  surfaceClassName,
} from "@/components/styles";

const savedAccounts = [
  {
    id: "host",
    label: "Demo host",
    detail: "Book a cook",
    email: "host.demo.homeservice@mailinator.com",
    password: "HostTable2026!",
  },
  {
    id: "cook",
    label: "Demo cook",
    detail: "Accept the meal",
    email: "cook.demo.homeservice@mailinator.com",
    password: "CookTable2026!",
  },
] as const;

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState | null, FormData>(login, null);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {savedAccounts.map((account) => (
          <form key={account.id} action={formAction}>
            <input type="hidden" name="email" value={account.email} />
            <input type="hidden" name="password" value={account.password} />
            <button
              type="submit"
              disabled={pending}
              className={`${surfaceClassName} flex w-full flex-col items-start gap-1 px-4 py-3 text-left`}
            >
              <span className="text-sm font-semibold text-navy">{account.label}</span>
              <span className="text-xs text-muted">{account.detail}</span>
              <span className="text-xs text-copper">{account.email}</span>
            </button>
          </form>
        ))}
      </div>
      <form action={formAction} className={`flex flex-col gap-6 ${surfaceClassName} p-6`}>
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
            autoComplete="current-password"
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
          <p className="text-sm text-ink" role="alert">
            {state.message}
          </p>
        ) : null}

        <button type="submit" disabled={pending} className={primaryButtonClassName}>
          {pending ? "Logging in…" : "Log in"}
        </button>
      </form>
    </div>
  );
}
