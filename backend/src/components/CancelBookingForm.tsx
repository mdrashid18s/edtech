"use client";

import { SubmitButton, useForm } from "@edutech/shared/ui";
import { cancelBookingAction } from "@/app/actions/manage";

export function CancelBookingForm({ bookingId, paid }: { bookingId: string; paid: boolean }) {
  const { state, formAction } = useForm(cancelBookingAction);
  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        const msg = paid ? "This seat is PAID. Cancelling frees the seat and flags the order for refund. Continue?" : "Release this held seat?";
        if (!confirm(msg)) e.preventDefault();
      }}
    >
      <input type="hidden" name="booking_id" value={bookingId} />
      <SubmitButton variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" pendingText="…">Cancel</SubmitButton>
      {state.message && <p className={state.ok ? "text-xs text-emerald-600" : "text-xs text-red-600"}>{state.message}</p>}
    </form>
  );
}
