"use client";

import { Formatter } from "@edutech/shared/format";
import type { Batch } from "@edutech/shared/types";
import { Alert, Button, SubmitButton, cn, useForm } from "@edutech/shared/ui";
import { bookSeatAction } from "@/app/actions/booking";

/** One booking form per batch; the seat is held by the API under a row lock. */
export function BatchPicker({ batches, courseSlug, signedIn }: { batches: Batch[]; courseSlug: string; signedIn: boolean }) {
  const { state, formAction } = useForm(bookSeatAction);

  if (batches.length === 0) {
    return <p className="mt-3 text-sm text-muted">No upcoming batches right now. Check back soon.</p>;
  }

  return (
    <div className="mt-3 space-y-3">
      {state.message && !state.ok && <Alert tone="error">{state.message}</Alert>}
      {batches.map((batch) => {
        const fill = Formatter.percent(batch.booked_seats, batch.total_seats);
        return (
          <div key={batch.id} className="rounded-xl border border-line p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">{batch.name}</p>
                <p className="mt-0.5 text-xs text-muted">
                  Starts {Formatter.date(batch.start_date)}
                  {batch.schedule && ` · ${batch.schedule}`}
                  {batch.start_time && ` · ${Formatter.time(batch.start_time)}–${Formatter.time(batch.end_time)}`}
                </p>
                {batch.venue && <p className="mt-0.5 text-xs text-muted">📍 {batch.venue}</p>}
              </div>
              <span className={cn("shrink-0 text-xs font-semibold", batch.seats_left <= 5 ? "text-accent-600" : "text-emerald-600")}>
                {batch.seats_left > 0 ? `${batch.seats_left} seats left` : "Full"}
              </span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-brand-50">
              <div className={cn("h-full rounded-full", fill >= 85 ? "bg-accent-500" : "bg-brand-500")} style={{ width: `${fill}%` }} />
            </div>
            <div className="mt-3">
              {!batch.is_bookable ? (
                <Button disabled variant="outline" className="w-full">Booking closed</Button>
              ) : signedIn ? (
                <form action={formAction}>
                  <input type="hidden" name="batch_id" value={batch.id} />
                  <input type="hidden" name="course_slug" value={courseSlug} />
                  <SubmitButton className="w-full" pendingText="Reserving seat…">Book seat</SubmitButton>
                </form>
              ) : (
                <Button href={`/login?next=${encodeURIComponent(`/courses/${courseSlug}`)}`} className="w-full">
                  Log in to book
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
