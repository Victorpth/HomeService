"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";

import { useCurrency } from "@/components/currency-provider";
import { useI18n } from "@/components/i18n/locale-provider";
import { fill } from "@/lib/i18n/config";
import { displayAmount } from "@/lib/pricing";
import type { SampleDish } from "@/lib/sample-cooks";

export function DishGallery({
  dishes,
  cookName,
  index,
  onIndex,
}: {
  dishes: SampleDish[];
  cookName: string;
  index: number;
  onIndex: (index: number) => void;
}) {
  const { locale, copy } = useI18n();
  const { currency, rate } = useCurrency();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const scrolled = useRef(-1);
  const moving = useRef(false);
  const drag = useRef<{ pointerId: number; startX: number; scrollLeft: number } | null>(null);
  const dish = dishes[index] ?? dishes[0];

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;

    if (!scroller || scroller.clientWidth === 0 || scrolled.current === index) {
      return;
    }

    const first = scrolled.current === -1;
    moving.current = true;
    scrolled.current = index;
    scroller.scrollTo({
      left: index * scroller.clientWidth,
      behavior: first ? "auto" : "smooth",
    });
    const timer = window.setTimeout(() => {
      moving.current = false;
    }, 450);

    return () => window.clearTimeout(timer);
  }, [index]);

  function publish() {
    const scroller = scrollerRef.current;

    if (!scroller || scroller.clientWidth === 0 || moving.current) {
      return;
    }

    const next = Math.min(
      dishes.length - 1,
      Math.max(0, Math.round(scroller.scrollLeft / scroller.clientWidth)),
    );

    if (next === scrolled.current) {
      return;
    }

    scrolled.current = next;
    onIndex(next);
  }

  function go(next: number) {
    onIndex(Math.min(dishes.length - 1, Math.max(0, next)));
  }

  if (!dish) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">{copy.swipePhotos}</p>
      <div className="relative">
        <div
          ref={scrollerRef}
          onScroll={publish}
          onPointerDown={(event) => {
            if (event.pointerType === "touch") {
              return;
            }

            const scroller = scrollerRef.current;

            if (!scroller) {
              return;
            }

            drag.current = {
              pointerId: event.pointerId,
              startX: event.clientX,
              scrollLeft: scroller.scrollLeft,
            };
            scroller.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const scroller = scrollerRef.current;
            const current = drag.current;

            if (!scroller || !current || current.pointerId !== event.pointerId) {
              return;
            }

            scroller.scrollLeft = current.scrollLeft - (event.clientX - current.startX);
          }}
          onPointerUp={(event) => {
            const scroller = scrollerRef.current;

            if (!scroller || drag.current?.pointerId !== event.pointerId || scroller.clientWidth === 0) {
              drag.current = null;
              return;
            }

            drag.current = null;
            moving.current = true;
            window.setTimeout(() => {
              moving.current = false;
            }, 450);
            const next = Math.min(
              dishes.length - 1,
              Math.max(0, Math.round(scroller.scrollLeft / scroller.clientWidth)),
            );
            scroller.scrollTo({ left: next * scroller.clientWidth, behavior: "smooth" });
            if (next !== scrolled.current) {
              scrolled.current = next;
              onIndex(next);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              go(index + 1);
            }

            if (event.key === "ArrowLeft") {
              event.preventDefault();
              go(index - 1);
            }
          }}
          tabIndex={0}
          aria-label={fill(copy.dishesBy, { cook: cookName })}
          className="flex cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-3xl select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-navy active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {dishes.map((item) => (
            <div key={item.name} className="relative aspect-[4/3] w-full shrink-0 snap-center">
              <Image
                src={item.photo}
                alt={fill(copy.dishAlt, { dish: item.name, cook: cookName })}
                fill
                sizes="(min-width: 1024px) 640px, 100vw"
                className="pointer-events-none object-cover"
                draggable={false}
              />
            </div>
          ))}
        </div>
        {dishes.length > 1 ? (
          <>
            <button
              type="button"
              aria-label={copy.previousDish}
              onClick={() => go(index - 1)}
              disabled={index === 0}
              className="absolute top-1/2 left-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-lg text-navy shadow disabled:opacity-40"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label={copy.nextDish}
              onClick={() => go(index + 1)}
              disabled={index === dishes.length - 1}
              className="absolute top-1/2 right-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-lg text-navy shadow disabled:opacity-40"
            >
              ›
            </button>
          </>
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-navy" aria-live="polite">
          {dish.name} · {displayAmount(dish.priceEur, currency, rate, locale)}
        </p>
        <div className="flex gap-2" aria-label={copy.chooseDishPhoto}>
          {dishes.map((item, itemIndex) => (
            <button
              key={item.name}
              type="button"
              aria-label={item.name}
              aria-pressed={itemIndex === index}
              onClick={() => go(itemIndex)}
              className={`h-2.5 w-2.5 rounded-full ${itemIndex === index ? "bg-navy" : "bg-navy/25"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
