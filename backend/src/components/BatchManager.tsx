"use client";

import { Formatter } from "@edutech/shared/format";
import type { Batch, CourseMode, Meta } from "@edutech/shared/types";
import { Field, FormMessage, Input, Select, StatusBadge, SubmitButton, cn, useForm } from "@edutech/shared/ui";
import { deleteBatchAction, saveBatchAction } from "@/app/actions/manage";

export function BatchManager({ courseId, batches, meta, mode }: { courseId: string; batches: Batch[]; meta: Meta; mode: CourseMode }) {
  return (
    <div className="space-y-4">
      {batches.length === 0 && <p className="text-sm text-muted">No batches yet. Add the first one below.</p>}
      {batches.map((b) => (
        <details key={b.id} className="group rounded-xl border border-line">
          <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
            <div>
              <p className="font-semibold text-ink">{b.name}</p>
              <p className="text-xs text-muted">
                {Formatter.date(b.start_date)}
                {b.end_date && ` – ${Formatter.date(b.end_date)}`}
                {b.schedule && ` · ${b.schedule}`}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-36">
                <div className="flex justify-between text-xs text-muted"><span>{b.booked_seats}/{b.total_seats} seats</span><span>{b.seats_left} left</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-brand-50">
                  <div className={cn("h-full rounded-full", b.seats_left === 0 ? "bg-accent-500" : "bg-brand-500")} style={{ width: `${Formatter.percent(b.booked_seats, b.total_seats)}%` }} />
                </div>
              </div>
              <StatusBadge status={b.status} />
              <span className="text-xs font-medium text-brand-600 group-open:hidden">Edit</span>
            </div>
          </summary>
          <div className="border-t border-line p-4">
            <BatchForm courseId={courseId} batch={b} meta={meta} mode={mode} />
          </div>
        </details>
      ))}

      <details className="rounded-xl border border-dashed border-brand-300 bg-brand-50/40" open={batches.length === 0}>
        <summary className="cursor-pointer list-none p-4 text-sm font-semibold text-brand-700 [&::-webkit-details-marker]:hidden">+ Add a batch</summary>
        <div className="border-t border-brand-200 p-4">
          <BatchForm courseId={courseId} meta={meta} mode={mode} />
        </div>
      </details>
    </div>
  );
}

/** Same form creates and edits a batch. */
function BatchForm({ courseId, batch, meta, mode }: { courseId: string; batch?: Batch; meta: Meta; mode: CourseMode }) {
  const { state, formAction, error, value } = useForm(saveBatchAction);
  const remove = useForm(deleteBatchAction);
  const f = (name: string, fallback?: string | number | null) => ({
    name,
    id: `${batch?.id ?? "new"}-${name}`,
    defaultValue: value(name, fallback === null || fallback === undefined ? "" : String(fallback)),
    invalid: !!error(name),
  });

  return (
    <div className="space-y-4">
      <form action={formAction} className="space-y-4" noValidate>
        <FormMessage state={state} />
        <input type="hidden" name="course_id" value={courseId} />
        {batch && <input type="hidden" name="batch_id" value={batch.id} />}
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Batch name" name={`${batch?.id ?? "new"}-name`} error={error("name")} required>
            <Input {...f("name", batch?.name)} placeholder="e.g. Weekend Batch" maxLength={120} />
          </Field>
          <Field label="Start date" name={`${batch?.id ?? "new"}-start_date`} error={error("start_date")} required>
            <Input {...f("start_date", batch?.start_date)} type="date" />
          </Field>
          <Field label="End date" name={`${batch?.id ?? "new"}-end_date`} error={error("end_date")}>
            <Input {...f("end_date", batch?.end_date)} type="date" />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Days" name={`${batch?.id ?? "new"}-schedule`} error={error("schedule")} className="sm:col-span-2">
            <Input {...f("schedule", batch?.schedule)} placeholder="Mon, Wed, Fri" maxLength={120} />
          </Field>
          <Field label="From" name={`${batch?.id ?? "new"}-start_time`} error={error("start_time")}>
            <Input {...f("start_time", batch?.start_time)} type="time" />
          </Field>
          <Field label="To" name={`${batch?.id ?? "new"}-end_time`} error={error("end_time")}>
            <Input {...f("end_time", batch?.end_time)} type="time" />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Total seats" name={`${batch?.id ?? "new"}-total_seats`} error={error("total_seats")} hint={batch ? `${batch.booked_seats} already booked` : undefined} required>
            <Input {...f("total_seats", batch?.total_seats ?? 30)} type="number" min={Math.max(1, batch?.booked_seats ?? 1)} max={5000} />
          </Field>
          {mode !== "online" && (
            <Field label="Venue" name={`${batch?.id ?? "new"}-venue`} error={error("venue")}>
              <Input {...f("venue", batch?.venue)} maxLength={191} />
            </Field>
          )}
          {batch && (
            <Field label="Status" name={`${batch.id}-status`} error={error("status")}>
              <Select {...f("status", batch.status)}>
                {meta.batch_statuses.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </Field>
          )}
        </div>
        <div className="flex justify-end">
          <SubmitButton size="sm" pendingText="Saving…">{batch ? "Save batch" : "Add batch"}</SubmitButton>
        </div>
      </form>

      {batch && batch.booked_seats === 0 && (
        <form
          action={remove.formAction}
          onSubmit={(e) => {
            if (!confirm("Delete this batch?")) e.preventDefault();
          }}
          className="flex items-center justify-end gap-3 border-t border-line pt-3"
        >
          {remove.state.message && <span className={remove.state.ok ? "text-xs text-emerald-600" : "text-xs text-red-600"}>{remove.state.message}</span>}
          <input type="hidden" name="batch_id" value={batch.id} />
          <SubmitButton variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" pendingText="Deleting…">Delete batch</SubmitButton>
        </form>
      )}
    </div>
  );
}
