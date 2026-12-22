"use client";

import { useEffect, useState } from "react";

import { useI18n } from "@/components/i18n/locale-provider";
import { fieldClassName, secondaryButtonClassName } from "@/components/styles";
import { fill } from "@/lib/i18n/config";

type Suggestion = {
  label: string;
  city: string;
  score: number;
};

export function AddressField({ zone }: { zone: string }) {
  const { copy } = useI18n();
  const [address, setAddress] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [fetchedAt, setFetchedAt] = useState("");
  const [retry, setRetry] = useState(0);

  const query = address.trim();
  const canSearch = query.length >= 3;

  useEffect(() => {
    if (!canSearch) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(false);

      try {
        const response = await fetch(`/api/address?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          setSuggestions([]);
          setError(true);
          return;
        }

        const payload: unknown = await response.json();
        const next = readSearch(payload);
        setSuggestions(next.results);
        setFetchedAt(next.fetchedAt);
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") {
          return;
        }

        setSuggestions([]);
        setError(true);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [address, canSearch, query, retry]);

  const visibleSuggestions = canSearch ? suggestions : [];
  const selected = visibleSuggestions.find((item) => item.label === address);
  const cityOk = selected ? selected.city.toLowerCase() === zone.trim().toLowerCase() : null;

  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor="address">
        {copy.address}
        <input
          id="address"
          name="address"
          type="text"
          required
          minLength={5}
          maxLength={200}
          autoComplete="street-address"
          placeholder={copy.addressPlaceholder}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          className={fieldClassName}
        />
      </label>
      <p className="text-sm text-muted">{fill(copy.addressHelp, { city: zone })}</p>
      {canSearch && loading ? <p className="text-sm text-muted">{copy.addressLoading}</p> : null}
      {canSearch && error ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-danger">{copy.addressError}</p>
          <button type="button" className={secondaryButtonClassName} onClick={() => setRetry((value) => value + 1)}>
            {copy.retry}
          </button>
        </div>
      ) : null}
      {canSearch && !loading && !error && visibleSuggestions.length === 0 ? (
        <p className="text-sm text-muted">{copy.addressNone}</p>
      ) : null}
      {visibleSuggestions.length > 0 ? (
        <ul className="overflow-hidden rounded-xl border border-navy/10 bg-white">
          {visibleSuggestions.map((item) => (
            <li key={item.label}>
              <button
                type="button"
                className="flex w-full flex-col items-start gap-0.5 px-3 py-2.5 text-left hover:bg-paper"
                onClick={() => setAddress(item.label)}
              >
                <span className="text-sm font-medium text-navy">{item.label}</span>
                <span className="text-xs text-muted">{item.city}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {cityOk === false ? <p className="text-sm text-danger">{fill(copy.addressWrongCity, { city: zone })}</p> : null}
      {cityOk === true ? <p className="text-sm text-navy">{fill(copy.addressCityOk, { city: zone })}</p> : null}
      {fetchedAt ? (
        <p className="text-xs text-muted">
          {fill(copy.addressFetched, { time: formatStamp(fetchedAt) })}
        </p>
      ) : null}
    </div>
  );
}

function readSearch(payload: unknown) {
  if (!payload || typeof payload !== "object") {
    return { fetchedAt: "", results: [] as Suggestion[] };
  }

  const row = payload as Record<string, unknown>;
  const results = Array.isArray(row.results)
    ? row.results.flatMap((item) => {
        if (!item || typeof item !== "object") {
          return [];
        }

        const suggestion = item as Record<string, unknown>;
        if (typeof suggestion.label !== "string" || typeof suggestion.city !== "string") {
          return [];
        }

        return [
          {
            label: suggestion.label,
            city: suggestion.city,
            score: typeof suggestion.score === "number" ? suggestion.score : 0,
          },
        ];
      })
    : [];

  return {
    fetchedAt: typeof row.fetchedAt === "string" ? row.fetchedAt : "",
    results,
  };
}

function formatStamp(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date(value));
}
