"use server";

import { ApiError } from "@edutech/shared/api";
import type { CheckoutData } from "@edutech/shared/types";
import { ActionRunner } from "@edutech/shared/server";
import { uuidSchema, z } from "@edutech/shared/validation";
import { redirect } from "next/navigation";
import { portal } from "@/lib/portal";

type StartResult = { ok: true; checkout: CheckoutData } | { ok: false; message: string };

/** Creates (or reuses) the gateway order. Returns only public checkout options. */
export async function startCheckoutAction(orderId: string): Promise<StartResult> {
  const id = uuidSchema.safeParse(orderId);
  if (!id.success) return { ok: false, message: "Invalid order." };

  await portal.requireUser(`/checkout/${id.data}`);

  try {
    const { data } = await (await portal.api()).orders.checkout(id.data);
    return { ok: true, checkout: data };
  } catch (error) {
    return { ok: false, message: ActionRunner.fromError(error).message ?? "Could not start payment." };
  }
}

const verifySchema = z.object({
  gateway_order_id: z.string().regex(/^[A-Za-z0-9_]{1,64}$/),
  payment_id: z.string().regex(/^[A-Za-z0-9_]{1,64}$/),
  signature: z.string().regex(/^[a-f0-9]{64}$/),
});

/**
 * Sends the gateway's signed result to Laravel, which verifies the HMAC
 * signature — the browser's word alone never marks an order paid.
 */
export async function verifyPaymentAction(orderId: string, input: z.input<typeof verifySchema>): Promise<{ ok: false; message: string }> {
  const id = uuidSchema.safeParse(orderId);
  const payload = verifySchema.safeParse(input);
  if (!id.success || !payload.success) return { ok: false, message: "Payment could not be verified." };

  await portal.requireUser(`/checkout/${id.data}`);

  try {
    await (await portal.api()).orders.verify(id.data, payload.data);
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) return { ok: false, message: error.message };
    return { ok: false, message: "We could not confirm your payment yet. If money was deducted it will be reconciled automatically." };
  }

  redirect(`/checkout/${id.data}?paid=1`);
}
