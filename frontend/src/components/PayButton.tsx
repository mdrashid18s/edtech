"use client";

import { Alert, Button, Spinner } from "@edutech/shared/ui";
import type { CheckoutData } from "@edutech/shared/types";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { startCheckoutAction, verifyPaymentAction } from "@/app/actions/checkout";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open(): void; on(event: string, cb: (r: { error?: { description?: string } }) => void): void };
  }
}

/** Seat-hold countdown + pay button. The server verifies every payment signature. */
export function PayButton({ orderId, expiresAt, gateway }: { orderId: string; expiresAt: string; gateway: "razorpay" | "mock" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [mock, setMock] = useState<CheckoutData | null>(null);
  const [pending, startTransition] = useTransition();
  const remaining = useCountdown(expiresAt);

  useEffect(() => {
    if (remaining === 0) router.refresh();
  }, [remaining, router]);

  const verify = (gatewayOrderId: string, paymentId: string, signature: string) =>
    startTransition(async () => {
      const result = await verifyPaymentAction(orderId, { gateway_order_id: gatewayOrderId, payment_id: paymentId, signature });
      if (result && !result.ok) setError(result.message);
    });

  const pay = () =>
    startTransition(async () => {
      setError(null);
      const result = await startCheckoutAction(orderId);
      if (!result.ok) return setError(result.message);

      const c = result.checkout;
      if (c.gateway === "mock") return setMock(c);

      if (!window.Razorpay) return setError("Payment window failed to load. Please refresh the page.");
      const rzp = new window.Razorpay({
        key: c.key,
        order_id: c.order_id,
        amount: c.amount,
        currency: c.currency,
        name: c.name,
        description: c.description,
        prefill: c.prefill,
        theme: { color: "#4f46e5" },
        handler: (r: RazorpayResponse) => verify(r.razorpay_order_id, r.razorpay_payment_id, r.razorpay_signature),
      });
      rzp.on("payment.failed", (r) => setError(r.error?.description ?? "Payment failed. Please try again."));
      rzp.open();
    });

  const minutes = Math.floor(remaining / 60);
  const seconds = String(remaining % 60).padStart(2, "0");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <span>Your seat is held for</span>
        <span className="font-mono text-base font-bold tabular-nums" aria-live="polite" suppressHydrationWarning>
          {minutes}:{seconds}
        </span>
      </div>
      {error && <Alert tone="error">{error}</Alert>}

      {mock ? (
        <div className="space-y-3 rounded-xl border border-dashed border-brand-300 bg-brand-50/50 p-4">
          <p className="text-sm text-ink-soft">
            <strong>Test mode:</strong> no real money is charged. The API signed this simulated payment; it goes through the same server-side verification as Razorpay.
          </p>
          <div className="flex gap-2">
            <Button onClick={() => verify(mock.order_id, mock.mock!.payment_id, mock.mock!.signature)} disabled={pending}>
              {pending && <Spinner />} Simulate successful payment
            </Button>
            <Button variant="ghost" onClick={() => setMock(null)} disabled={pending}>Cancel</Button>
          </div>
        </div>
      ) : (
        <Button size="lg" className="w-full" onClick={pay} disabled={pending || remaining === 0}>
          {pending && <Spinner />} {gateway === "mock" ? "Pay now (test mode)" : "Pay securely"}
        </Button>
      )}
    </div>
  );
}

function useCountdown(until: string): number {
  const target = new Date(until).getTime();
  const calc = () => Math.max(0, Math.floor((target - Date.now()) / 1000));
  const [left, setLeft] = useState(calc);

  useEffect(() => {
    const id = setInterval(() => setLeft(Math.max(0, Math.floor((target - Date.now()) / 1000))), 1000);
    return () => clearInterval(id);
  }, [target]);

  return left;
}
