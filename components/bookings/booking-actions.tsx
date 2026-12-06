"use client";

import { useActionState } from "react";

import {
  confirmPayment,
  leaveReview,
  markMealDone,
  respondToBooking,
  type BookingState,
} from "@/app/bookings/actions";
import {
  alertClassName,
  fieldClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
  textareaClassName,
} from "@/components/styles";
import type { BookingRow } from "@/lib/bookings";

export function BookingActions({
  booking,
  side,
}: {
  booking: BookingRow;
  side: "host" | "cook";
}) {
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

  return <p className="text-sm text-muted">{waitingCopy(booking, side)}</p>;
}

function DecisionForm({ bookingId }: { bookingId: string }) {
  const [state, formAction, pending] = useActionState<BookingState | null, FormData>(
    respondToBooking,
    null,
  );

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
          Accept
        </button>
        <button
          type="submit"
          name="decision"
          value="declined"
          disabled={pending}
          className={secondaryButtonClassName}
        >
          Decline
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

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="bookingId" value={bookingId} />
      <p className="text-sm text-muted">Simulated payment. Nothing is charged to a card.</p>
      <button type="submit" disabled={pending} className={`${primaryButtonClassName} w-fit`}>
        {pending ? "Saving…" : `Confirm payment of ${totalEur} EUR`}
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

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="bookingId" value={bookingId} />
      <button type="submit" disabled={pending} className={`${primaryButtonClassName} w-fit`}>
        {pending ? "Saving…" : "The meal took place"}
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

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="bookingId" value={bookingId} />
      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor={`rating-${bookingId}`}>
        Rating
        <select id={`rating-${bookingId}`} name="rating" required defaultValue="5" className={fieldClassName}>
          <option value="5">5</option>
          <option value="4">4</option>
          <option value="3">3</option>
          <option value="2">2</option>
          <option value="1">1</option>
        </select>
      </label>
      <label className="flex flex-col gap-2 text-sm text-ink" htmlFor={`comment-${bookingId}`}>
        Comment
        <textarea
          id={`comment-${bookingId}`}
          name="comment"
          required
          minLength={2}
          maxLength={800}
          placeholder="How was the meal?"
          className={textareaClassName}
        />
      </label>
      <button type="submit" disabled={pending} className={`${primaryButtonClassName} w-fit`}>
        {pending ? "Saving…" : "Save review"}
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

function waitingCopy(booking: BookingRow, side: "host" | "cook") {
  if (side === "host" && booking.status === "requested") {
    return "Waiting for the cook to accept.";
  }

  if (side === "cook" && booking.status === "accepted") {
    return "Accepted. Waiting for the host to pay.";
  }

  if (side === "host" && booking.status === "paid") {
    return "Paid. The cook marks the meal when it is done.";
  }

  if (booking.status === "finished" && booking.hasReview) {
    return "Reviewed.";
  }

  if (booking.status === "finished") {
    return "Finished. The host can leave a review.";
  }

  if (booking.status === "declined") {
    return "You declined this request.";
  }

  if (booking.status === "cancelled") {
    return "Cancelled.";
  }

  return "";
}
