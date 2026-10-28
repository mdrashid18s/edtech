"use server";

import type { ActionState } from "@edutech/shared/types";
import { ActionRunner } from "@edutech/shared/server";
import { slugSchema, uuidSchema } from "@edutech/shared/validation";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { portal } from "@/lib/portal";

/** Hold a seat in a batch, then go to checkout (or straight to the profile for free courses). */
export async function bookSeatAction(_: ActionState, form: FormData): Promise<ActionState> {
  const batchId = uuidSchema.safeParse(form.get("batch_id"));
  const slug = slugSchema.safeParse(form.get("course_slug"));
  if (!batchId.success || !slug.success) return { ok: false, message: "Invalid request." };

  await portal.requireUser(`/courses/${slug.data}`);

  let destination = "";
  const result = await ActionRunner.run(null, async () => {
    const { data: order } = await (await portal.api()).bookings.book(batchId.data);
    updateTag(`course:${slug.data}`); // seats-left changed
    destination = order.status === "paid" ? "/profile?enrolled=1" : `/checkout/${order.id}`;
  });
  if (!result.ok) return result;

  redirect(destination);
}

export async function cancelBookingAction(_: ActionState, form: FormData): Promise<ActionState> {
  const bookingId = uuidSchema.safeParse(form.get("booking_id"));
  if (!bookingId.success) return { ok: false, message: "Invalid request." };

  await portal.requireUser();

  return ActionRunner.run(null, async () => {
    await (await portal.api()).bookings.cancel(bookingId.data, "Cancelled by student");
    updateTag("courses");
    refresh();
    return { ok: true, message: "Booking cancelled and seat released." };
  });
}
