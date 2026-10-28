"use server";

import type { ActionState, CourseStatus } from "@edutech/shared/types";
import { ActionRunner, validateImage } from "@edutech/shared/server";
import { batchSchema, courseSchema, uuidSchema, z } from "@edutech/shared/validation";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { portal } from "@/lib/portal";

/**
 * Teacher management actions. Every action re-authenticates (requireUser)
 * and every id is validated before use; ownership is enforced by the API's
 * policies, so a forged id for another teacher's course gets a 403.
 */

const id = (form: FormData, key: string) => {
  const parsed = uuidSchema.safeParse(form.get(key));
  return parsed.success ? parsed.data : null;
};

const invalid: ActionState = { ok: false, message: "Invalid request." };

export async function saveCourseAction(_: ActionState, form: FormData): Promise<ActionState> {
  await portal.requireUser();
  const courseId = form.get("course_id") ? id(form, "course_id") : undefined;
  if (courseId === null) return invalid;

  const parsed = ActionRunner.parse(courseSchema, form);
  if ("state" in parsed) return parsed.state;

  let createdId = "";
  const result = await ActionRunner.run(form, async () => {
    const api = await portal.api();
    if (courseId) {
      await api.courses.update(courseId, parsed.data);
      refresh();
      return { ok: true, message: "Course saved." };
    }
    createdId = (await api.courses.create(parsed.data)).data.id;
  });
  if (!result.ok || courseId) return result;

  redirect(`/courses/${createdId}?created=1`);
}

const statusSchema = z.enum(["draft", "published", "archived"]);

export async function setCourseStatusAction(_: ActionState, form: FormData): Promise<ActionState> {
  await portal.requireUser();
  const courseId = id(form, "course_id");
  const status = statusSchema.safeParse(form.get("status"));
  if (!courseId || !status.success) return invalid;

  return ActionRunner.run(null, async () => {
    await (await portal.api()).courses.setStatus(courseId, status.data as CourseStatus);
    refresh();
    return { ok: true, message: status.data === "published" ? "Course is live on the website." : `Course moved to ${status.data}.` };
  });
}

export async function uploadThumbnailAction(_: ActionState, form: FormData): Promise<ActionState> {
  await portal.requireUser();
  const courseId = id(form, "course_id");
  if (!courseId) return invalid;
  const bad = validateImage(form.get("image"));
  if (bad) return bad;

  return ActionRunner.run(null, async () => {
    await (await portal.api()).courses.uploadThumbnail(courseId, form.get("image") as File);
    refresh();
    return { ok: true, message: "Thumbnail updated." };
  });
}

export async function deleteCourseAction(_: ActionState, form: FormData): Promise<ActionState> {
  await portal.requireUser();
  const courseId = id(form, "course_id");
  if (!courseId) return invalid;

  const result = await ActionRunner.run(null, async () => {
    await (await portal.api()).courses.remove(courseId);
  });
  if (!result.ok) return result;

  redirect("/courses?deleted=1");
}

export async function saveBatchAction(_: ActionState, form: FormData): Promise<ActionState> {
  await portal.requireUser();
  const batchId = form.get("batch_id") ? id(form, "batch_id") : undefined;
  const courseId = id(form, "course_id");
  if (batchId === null || (!batchId && !courseId)) return invalid;

  const parsed = ActionRunner.parse(batchSchema, form);
  if ("state" in parsed) return parsed.state;

  return ActionRunner.run(form, async () => {
    const api = await portal.api();
    if (batchId) await api.courses.updateBatch(batchId, parsed.data);
    else await api.courses.createBatch(courseId!, parsed.data);
    refresh();
    return { ok: true, message: batchId ? "Batch updated." : "Batch added." };
  });
}

export async function deleteBatchAction(_: ActionState, form: FormData): Promise<ActionState> {
  await portal.requireUser();
  const batchId = id(form, "batch_id");
  if (!batchId) return invalid;

  return ActionRunner.run(null, async () => {
    await (await portal.api()).courses.removeBatch(batchId);
    refresh();
    return { ok: true, message: "Batch deleted." };
  });
}

export async function cancelBookingAction(_: ActionState, form: FormData): Promise<ActionState> {
  await portal.requireUser();
  const bookingId = id(form, "booking_id");
  if (!bookingId) return invalid;
  const reason = String(form.get("reason") ?? "").trim().slice(0, 191) || "Cancelled by teacher";

  return ActionRunner.run(null, async () => {
    await (await portal.api()).bookings.cancel(bookingId, reason);
    refresh();
    return { ok: true, message: "Booking cancelled." };
  });
}

const enrollmentSchema = z.object({
  status: z.enum(["active", "completed"]).optional(),
  progress_percent: z.coerce.number().int().min(0).max(100).optional(),
});

export async function updateEnrollmentAction(_: ActionState, form: FormData): Promise<ActionState> {
  await portal.requireUser();
  const enrollmentId = id(form, "enrollment_id");
  const parsed = enrollmentSchema.safeParse({
    status: form.get("status") || undefined,
    progress_percent: form.get("progress_percent") || undefined,
  });
  if (!enrollmentId || !parsed.success) return invalid;

  return ActionRunner.run(null, async () => {
    await (await portal.api()).enrollments.update(enrollmentId, parsed.data);
    refresh();
    return { ok: true, message: "Enrollment updated." };
  });
}
