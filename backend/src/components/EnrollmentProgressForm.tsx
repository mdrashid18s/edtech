"use client";

import type { Enrollment } from "@edutech/shared/types";
import { SubmitButton, useForm } from "@edutech/shared/ui";
import { updateEnrollmentAction } from "@/app/actions/manage";

export function EnrollmentProgressForm({ enrollment }: { enrollment: Enrollment }) {
  const { state, formAction } = useForm(updateEnrollmentAction);
  return (
    <form action={formAction} className="flex items-center gap-2">
      <input type="hidden" name="enrollment_id" value={enrollment.id} />
      <label className="sr-only" htmlFor={`p-${enrollment.id}`}>Progress percent</label>
      <input
        id={`p-${enrollment.id}`}
        name="progress_percent"
        type="number"
        min={0}
        max={100}
        defaultValue={enrollment.progress_percent}
        className="h-9 w-20 rounded-lg border border-line px-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
      />
      <SubmitButton variant="outline" size="sm" pendingText="…">Save</SubmitButton>
      {enrollment.status !== "completed" && (
        <SubmitButton name="status" value="completed" variant="secondary" size="sm" pendingText="…">Complete</SubmitButton>
      )}
      {state.message && !state.ok && <span className="text-xs text-red-600">{state.message}</span>}
    </form>
  );
}
