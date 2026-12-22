"use client";

import { useActionState, useState } from "react";

import { login, type LoginState } from "@/app/login/actions";
import { PasswordField } from "@/components/password-field";
import { useI18n } from "@/components/i18n/locale-provider";
import { alertClassName, fieldClassName, primaryButtonClassName, surfaceClassName } from "@/components/styles";

const savedAccounts = [
  {
    id: "host",
    label: "host",
    email: "host.demo.homeservice@mailinator.com",
    password: "A12345678!",
  },
  {
    id: "cook",
    label: "cook",
    email: "cook.demo.homeservice@mailinator.com",
    password: "A12345678!",
  },
  {
    id: "admin",
    label: "admin",
    email: "admin.demo.homeservice@mailinator.com",
    password: "A12345678!",
  },
] as const;

function savedAccountLabel(
  label: (typeof savedAccounts)[number]["label"],
  copy: { demoHost: string; demoCook: string; demoAdmin: string },
) {
  if (label === "host") return copy.demoHost;
  if (label === "cook") return copy.demoCook;
  return copy.demoAdmin;
}

const fillSavedAccount = `
document.addEventListener("mousedown", function (event) {
  var option = event.target.closest("[data-saved-account]");
  if (!option) return;
  var email = document.getElementById("email");
  var password = document.getElementById("password");
  if (!email || !password) return;
  var setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  setValue.call(email, option.dataset.email || "");
  setValue.call(password, option.dataset.password || "");
  email.dispatchEvent(new Event("input", { bubbles: true }));
  password.dispatchEvent(new Event("input", { bubbles: true }));
  setTimeout(function () {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }, 0);
});
`;

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState | null, FormData>(login, null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [open, setOpen] = useState(false);
  const { copy } = useI18n();

  function choose(account: (typeof savedAccounts)[number]) {
    setEmail(account.email);
    setPassword(account.password);
  }

  return (
    <form action={formAction} className={`flex flex-col gap-6 ${surfaceClassName} p-6`}>
      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="email">
        {copy.email}
        <span className="group relative block w-full">
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="off"
            required
            value={email}
            role="combobox"
            aria-controls="saved-accounts"
            aria-expanded={open}
            aria-autocomplete="list"
            className={`${fieldClassName} w-full`}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onChange={(event) => {
              const nextEmail = event.target.value;
              const account = savedAccounts.find((item) => item.email === nextEmail);
              setEmail(nextEmail);
              if (account) setPassword(account.password);
            }}
          />
          <ul
            id="saved-accounts"
            role="listbox"
            className="mt-2 hidden overflow-hidden rounded-xl border border-navy/10 bg-white shadow-[0_20px_50px_-28px_rgba(30,42,58,0.55)] group-focus-within:block"
          >
            {savedAccounts.map((account) => (
              <li key={account.id} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={email === account.email}
                  data-saved-account=""
                  data-email={account.email}
                  data-password={account.password}
                  className="flex w-full flex-col items-start gap-0.5 px-3 py-2.5 text-left hover:bg-paper"
                  onMouseDown={() => {
                    choose(account);
                    window.setTimeout(() => {
                      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
                    }, 0);
                  }}
                >
                  <span className="text-sm font-medium text-navy">
                    {savedAccountLabel(account.label, copy)}
                  </span>
                  <span className="text-xs text-muted">{account.email}</span>
                </button>
              </li>
            ))}
          </ul>
        </span>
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
        autoComplete="off"
        value={password}
        onChange={setPassword}
      />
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
        {pending ? copy.loggingIn : copy.logIn}
      </button>
      <script dangerouslySetInnerHTML={{ __html: fillSavedAccount }} />
    </form>
  );
}
