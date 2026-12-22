"use client";

import { useState } from "react";

import { useI18n } from "@/components/i18n/locale-provider";
import {
  addMonthsKey,
  daysInMonth,
  formatMonthKey,
  formatWeekdayKey,
  monthKeyFromDate,
} from "@/lib/calendar";

export function MonthCalendar({
  today,
  value,
  unavailable,
  onChange,
  legend,
}: {
  today: string;
  value: string | null;
  unavailable: string[];
  onChange: (date: string) => void;
  legend: string;
}) {
  const { locale, copy } = useI18n();
  const [visibleMonth, setVisibleMonth] = useState(monthKeyFromDate(value ?? today));
  const lastMonth = addMonthsKey(monthKeyFromDate(today), 3);
  const cells = daysInMonth(visibleMonth);
  const blocked = new Set(unavailable);
  const atStart = visibleMonth <= monthKeyFromDate(today);
  const atEnd = visibleMonth >= lastMonth;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-base font-semibold text-navy">{formatMonthKey(visibleMonth, locale)}</p>
        <div className="flex gap-2">
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-navy/15 text-lg text-navy disabled:opacity-30"
            onClick={() => setVisibleMonth(addMonthsKey(visibleMonth, -1))}
            disabled={atStart}
            aria-label={copy.previousMonth}
          >
            ‹
          </button>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-navy/15 text-lg text-navy disabled:opacity-30"
            onClick={() => setVisibleMonth(addMonthsKey(visibleMonth, 1))}
            disabled={atEnd}
            aria-label={copy.nextMonth}
          >
            ›
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
        {copy.weekdays.map((day) => (
          <span key={day} className="flex h-8 items-center justify-center">
            {day}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, index) => {
          if (!date) {
            return <span key={`empty-${index}`} />;
          }

          const past = date < today;
          const booked = blocked.has(date);
          const selected = date === value;
          const label = formatWeekdayKey(date, locale);

          return (
            <button
              key={date}
              type="button"
              aria-disabled={past || booked}
              aria-pressed={selected}
              aria-label={booked ? `${label}, ${copy.unavailable}` : past ? `${label}, ${copy.past}` : label}
              onClick={() => {
                if (!past && !booked) {
                  onChange(date);
                }
              }}
              className={`flex aspect-square items-center justify-center rounded-full text-base ${
                selected
                  ? "bg-navy font-semibold text-paper"
                  : booked
                    ? "cursor-not-allowed bg-danger/10 font-medium text-danger line-through decoration-2"
                    : past
                      ? "cursor-not-allowed text-navy/30"
                      : "text-navy hover:bg-navy/10"
              } ${date === today && !selected ? "ring-1 ring-navy/40" : ""}`}
            >
              {Number(date.slice(8))}
            </button>
          );
        })}
      </div>
      <p className="flex items-center gap-2 text-xs text-muted">
        <span
          className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-danger/10 text-danger line-through"
          aria-hidden="true"
        >
          13
        </span>
        {legend}
      </p>
    </div>
  );
}
