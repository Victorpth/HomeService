"use client";

import { useActionState } from "react";

import {
  confirmPayment,
  leaveReview,
  markMealDone,
  respondToBooking,
  type BookingState,
} from "@/app/bookings/actions";
import { RatingGauge } from "@/components/rating-gauge";
import {
  alertClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
  textareaClassName,
} from "@/components/styles";
import { useCurrency } from "@/components/currency-provider";
import { useI18n } from "@/components/i18n/locale-provider";
import { fill } from "@/lib/i18n/config";
import type { BookingRow } from "@/lib/bookings";
import { displayAmount } from "@/lib/pricing";

export function BookingActions({
  booking,
  side,
}: {
  booking: BookingRow;
  side: "host" | "cook";
}) {
  const { copy } = useI18n();

  if (side === "cook" && booking.status === "requested") {
    return <DecisionForm bookingId={booking.id} />;
  }

  if (side === "cook" && (booking.status === "paid" || booking.status === "fulfilled")) {
    return <MealForm bookingId={booking.id} />;
  }

  if (side === "host" && booking.status === "accepted") {
    return <PaymentForm bookingId={booking.id} totalEur={booking.totalEur} />;
  }

  if (side === "host" && booking.status === "finished" && !booking.hasReview) {
    return <ReviewForm bookingId={booking.id} />;
  }

  return <p className="text-sm text-muted">{waitingCopy(booking, side, copy)}</p>;
}

function DecisionForm({ bookingId }: { bookingId: string }) {
  const [state, formAction, pending] = useActionState<BookingState | null, FormData>(
    respondToBooking,
    null,
  );
  const { copy } = useI18n();

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="bookingId" value={bookingId} />
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          name="decision"
          value="accepted"
          disabled={pending}
          className={primaryButtonClassName}
        >
          {copy.accept}
        </button>
        <button
          type="submit"
          name="decision"
          value="declined"
          disabled={pending}
          className={secondaryButtonClassName}
        >
          {copy.decline}
        </button>
      </div>
      <StatusMessage state={state} />
    </form>
  );
}

function PaymentForm({ bookingId, totalEur }: { bookingId: string; totalEur: number }) {
  const [state, formAction, pending] = useActionState<BookingState | null, FormData>(
    confirmPayment,
    null,
  );
  const { locale, copy } = useI18n();
  const { currency, rate } = useCurrency();

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="bookingId" value={bookingId} />
      <p className="text-sm text-muted">{copy.simulatedPay}</p>
      <button type="submit" disabled={pending} className={`${primaryButtonClassName} w-fit`}>
        {pending ? copy.saving : fill(copy.confirmPay, { price: displayAmount(totalEur, currency, rate, locale) })}
      </button>
      <StatusMessage state={state} />
    </form>
  );
}

function MealForm({ bookingId }: { bookingId: string }) {
  const [state, formAction, pending] = useActionState<BookingState | null, FormData>(
    markMealDone,
    null,
  );
  const { copy } = useI18n();

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="bookingId" value={bookingId} />
      <button type="submit" disabled={pending} className={`${primaryButtonClassName} w-fit`}>
        {pending ? copy.saving : copy.mealTookPlace}
      </button>
      <StatusMessage state={state} />
    </form>
  );
}

function ReviewForm({ bookingId }: { bookingId: string }) {
  const [state, formAction, pending] = useActionState<BookingState | null, FormData>(
    leaveReview,
    null,
  );
  const { copy } = useI18n();

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="bookingId" value={bookingId} />
      <RatingGauge id={`rating-${bookingId}`} name="rating" />
      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor={`comment-${bookingId}`}>
        {copy.comment}
        <textarea
          id={`comment-${bookingId}`}
          name="comment"
          required
          minLength={2}
          maxLength={800}
          placeholder={copy.howWasMeal}
          className={textareaClassName}
        />
      </label>
      <button type="submit" disabled={pending} className={`${primaryButtonClassName} w-fit`}>
        {pending ? copy.saving : copy.saveReview}
      </button>
      <StatusMessage state={state} />
    </form>
  );
}

function StatusMessage({ state }: { state: BookingState | null }) {
  if (!state?.message) {
    return null;
  }

  return (
    <p className={state.ok ? "text-sm text-ink" : alertClassName} role="status">
      {state.message}
    </p>
  );
}

function waitingCopy(booking: BookingRow, side: "host" | "cook", copy: ReturnType<typeof useI18n>["copy"]) {
  if (side === "host" && booking.status === "requested") {
    return copy.waitCook;
  }

  if (side === "cook" && booking.status === "accepted") {
    return copy.waitPay;
  }

  if (side === "host" && booking.status === "paid") {
    return copy.waitMeal;
  }

  if (booking.status === "finished" && booking.hasReview) {
    return copy.reviewed;
  }

  if (booking.status === "finished") {
    return copy.finishedReview;
  }

  if (booking.status === "declined") {
    return copy.declinedRequest;
  }

  if (booking.status === "cancelled") {
    return copy.cancelled;
  }

  return "";
}
