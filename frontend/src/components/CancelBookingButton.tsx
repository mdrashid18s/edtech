"use client";

import { SubmitButton, useForm } from "@edutech/shared/ui";
import { cancelBookingAction } from "@/app/actions/booking";

export function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const { state, formAction } = useForm(cancelBookingAction);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm("Cancel this booking and release the seat?")) e.preventDefault();
      }}
    >
      <input type="hidden" name="booking_id" value={bookingId} />
      <SubmitButton variant="ghost" size="sm" pendingText="Cancelling…">Cancel</SubmitButton>
      {state.message && !state.ok && <p className="mt-1 text-xs text-red-600">{state.message}</p>}
    </form>
  );
}
