"use client";

import { useState } from "react";

import { fieldClassName } from "@/components/styles";
import { useI18n } from "@/components/i18n/locale-provider";
import { passwordStrength } from "@/lib/password";

export function PasswordField({
  id,
  name,
  label,
  autoComplete,
  value,
  onChange,
  showStrength = false,
}: {
  id: string;
  name: string;
  label: string;
  autoComplete: string;
  value?: string;
  onChange?: (value: string) => void;
  showStrength?: boolean;
}) {
  const { copy } = useI18n();
  const [visible, setVisible] = useState(false);
  const [internal, setInternal] = useState("");
  const current = value ?? internal;
  const strength = passwordStrength(current);

  return (
    <div className="flex flex-col gap-2 text-sm text-ink">
      <label htmlFor={id}>{label}</label>
      <span className="relative block">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          minLength={8}
          maxLength={72}
          value={value}
          className={`${fieldClassName} w-full pr-20`}
          onChange={(event) => {
            setInternal(event.target.value);
            onChange?.(event.target.value);
          }}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-3 text-sm font-medium text-copper"
          onClick={() => setVisible((open) => !open)}
        >
          {visible ? copy.hidePassword : copy.showPassword}
        </button>
      </span>
      {showStrength && current ? (
        <p className="text-sm text-muted">
          {strength === 1
            ? copy.passwordWeak
            : strength === 2
              ? copy.passwordFair
              : copy.passwordStrong}
        </p>
      ) : null}
    </div>
  );
}
