"use client";

import type { Category, Course, Meta } from "@edutech/shared/types";
import { Field, FormMessage, Input, Select, SubmitButton, Textarea, useForm } from "@edutech/shared/ui";
import { saveCourseAction } from "@/app/actions/manage";

/** One form for create and edit: passing `course` switches it to edit mode. */
export function CourseForm({ course, categories, meta }: { course?: Course; categories: Category[]; meta: Meta }) {
  const { state, formAction, error, value } = useForm(saveCourseAction);
  const f = (name: string, fallback?: string | number | null) => ({
    name,
    defaultValue: value(name, fallback === null || fallback === undefined ? "" : String(fallback)),
    invalid: !!error(name),
  });

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage state={state} />
      {course && <input type="hidden" name="course_id" value={course.id} />}

      <Field label="Title" name="title" error={error("title")} required>
        <Input {...f("title", course?.title)} maxLength={180} required />
      </Field>
      <Field label="Short description" name="short_description" error={error("short_description")} hint="Shown on course cards (20–300 characters)." required>
        <Textarea {...f("short_description", course?.short_description)} maxLength={300} rows={2} className="min-h-0" required />
      </Field>
      <Field label="Full description" name="description" error={error("description")} required>
        <Textarea {...f("description", course?.description)} maxLength={20000} rows={8} required />
      </Field>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Category" name="category_id" error={error("category_id")}>
          <Select {...f("category_id", course?.category_id)}>
            <option value="">Uncategorised</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Field>
        <Field label="Level" name="level" error={error("level")} required>
          <Select {...f("level", course?.level ?? "beginner")}>
            {meta.course_levels.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        </Field>
        <Field label="Mode" name="mode" error={error("mode")} required>
          <Select {...f("mode", course?.mode ?? "online")}>
            {meta.course_modes.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-4">
        <Field label={`Price (${meta.billing.currency})`} name="price" error={error("price")} hint="0 = free" required>
          <Input {...f("price", course?.price ?? "0")} type="number" min={0} step="0.01" inputMode="decimal" required />
        </Field>
        <Field label="Sale price" name="sale_price" error={error("sale_price")} hint="Optional">
          <Input {...f("sale_price", course?.sale_price)} type="number" min={0} step="0.01" inputMode="decimal" />
        </Field>
        <Field label="Duration (hours)" name="duration_hours" error={error("duration_hours")}>
          <Input {...f("duration_hours", course?.duration_hours ?? 0)} type="number" min={0} max={5000} />
        </Field>
        <Field label="Language" name="language" error={error("language")}>
          <Input {...f("language", course?.language ?? "English")} maxLength={40} />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="What students will learn" name="what_you_learn" error={error("what_you_learn")} hint="One point per line (max 20).">
          <Textarea {...f("what_you_learn", course?.what_you_learn.join("\n"))} rows={5} />
        </Field>
        <Field label="Requirements" name="requirements" error={error("requirements")} hint="One per line (max 20).">
          <Textarea {...f("requirements", course?.requirements.join("\n"))} rows={5} />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink-soft">
        <input type="checkbox" name="is_featured" defaultChecked={course?.is_featured} className="size-4 rounded border-line text-brand-600 focus:ring-brand-500" />
        Feature this course on the home page
      </label>

      <div className="flex justify-end border-t border-line pt-5">
        <SubmitButton pendingText="Saving…">{course ? "Save changes" : "Create course"}</SubmitButton>
      </div>
    </form>
  );
}
