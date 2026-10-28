"use client";

import type { Course } from "@edutech/shared/types";
import { CourseThumb, SubmitButton, useForm } from "@edutech/shared/ui";
import { uploadThumbnailAction } from "@/app/actions/manage";

export function ThumbnailForm({ course }: { course: Course }) {
  const { state, formAction, error } = useForm(uploadThumbnailAction);
  return (
    <form action={formAction} className="space-y-3">
      <div className="aspect-[16/9] overflow-hidden rounded-xl"><CourseThumb title={course.title} src={course.thumbnail_url} /></div>
      <input type="hidden" name="course_id" value={course.id} />
      <input
        name="image"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        required
        className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700"
      />
      {error("image") ? <p className="text-xs text-red-600">{error("image")![0]}</p> : <p className="text-xs text-muted">16:9 · JPG, PNG or WEBP · max 2 MB</p>}
      {state.message && <p className={state.ok ? "text-xs text-emerald-600" : "text-xs text-red-600"}>{state.message}</p>}
      <SubmitButton variant="outline" className="w-full" pendingText="Uploading…">Upload thumbnail</SubmitButton>
    </form>
  );
}
