import { ApiError } from "@edutech/shared/api";
import { Formatter } from "@edutech/shared/format";
import { Alert, Button, Card, CourseThumb, StatusBadge } from "@edutech/shared/ui";
import { uuidSchema } from "@edutech/shared/validation";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Script from "next/script";
import { PayButton } from "@/components/PayButton";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

type Props = { params: Promise<{ order: string }>; searchParams: Promise<{ paid?: string }> };

export default async function CheckoutPage({ params, searchParams }: Props) {
  const { order: orderId } = await params;
  if (!uuidSchema.safeParse(orderId).success) notFound();

  await portal.requireUser(`/checkout/${orderId}`);
  const api = await portal.api();

  let order;
  try {
    order = (await api.orders.get(orderId)).data;
  } catch (error) {
    // 403 and 404 look the same: never confirm that someone else's order exists.
    if (error instanceof ApiError && (error.status === 403 || error.status === 404)) notFound();
    throw error;
  }

  const [meta, nonce, { paid }] = await Promise.all([api.catalog.meta().catch(() => null), headers().then((h) => h.get("x-nonce") ?? undefined), searchParams]);
  const holdActive = order.booking?.status === "held" && order.booking.expires_at !== null && new Date(order.booking.expires_at) > new Date();
  const payable = (order.status === "pending" || order.status === "failed") && holdActive;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {meta?.payment_gateway === "razorpay" && payable && <Script src="https://checkout.razorpay.com/v1/checkout.js" nonce={nonce} strategy="afterInteractive" />}

      <h1 className="text-3xl font-bold tracking-tight text-ink">Checkout</h1>
      <p className="mt-1 text-muted">Order {order.order_number}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <Card className="overflow-hidden">
          <div className="flex gap-5 p-6">
            <div className="hidden h-24 w-40 shrink-0 overflow-hidden rounded-xl sm:block">
              <CourseThumb title={order.course?.title ?? "Course"} src={order.course?.thumbnail_url} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-ink">{order.course?.title}</h2>
              {order.batch && (
                <p className="mt-1 text-sm text-muted">
                  {order.batch.name} · starts {Formatter.date(order.batch.start_date)}
                  {order.batch.schedule && ` · ${order.batch.schedule}`}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <StatusBadge status={order.status} />
                {order.booking && <span className="text-muted">Booking {order.booking.reference}</span>}
              </div>
            </div>
          </div>

          <div className="border-t border-line p-6">
            {order.status === "paid" ? (
              <div className="space-y-4">
                <Alert tone="success">
                  {paid ? "Payment successful! " : ""}You are enrolled. Your seat in <strong>{order.batch?.name}</strong> is confirmed.
                </Alert>
                <div className="flex flex-wrap gap-3">
                  <Button href="/profile">Go to my learning</Button>
                  <Button href="/profile/orders" variant="outline">View receipt</Button>
                </div>
              </div>
            ) : order.status === "refund_pending" ? (
              <Alert tone="warning">Your payment was received but the seat could not be confirmed. A full refund has been initiated.</Alert>
            ) : payable ? (
              <PayButton orderId={order.id} expiresAt={order.booking!.expires_at!} gateway={meta?.payment_gateway ?? "mock"} />
            ) : (
              <div className="space-y-4">
                <Alert tone="warning">This seat hold has expired or was cancelled. Book again to get a new seat.</Alert>
                {order.course && <Button href={`/courses/${order.course.slug}`}>Back to course</Button>}
              </div>
            )}
          </div>
        </Card>

        <Card className="h-fit p-6">
          <h2 className="font-semibold text-ink">Order summary</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Course price</dt><dd>{Formatter.amount(order.subtotal, order.currency)}</dd></div>
            {Number(order.discount) > 0 && (
              <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>− {Formatter.amount(order.discount, order.currency)}</dd></div>
            )}
            <div className="flex justify-between"><dt className="text-muted">GST{meta ? ` (${meta.billing.tax_percent}%)` : ""}</dt><dd>{Formatter.amount(order.tax, order.currency)}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink"><dt>Total</dt><dd>{Formatter.amount(order.total, order.currency)}</dd></div>
          </dl>
          <p className="mt-5 flex items-center gap-2 text-xs text-muted">
            <svg viewBox="0 0 24 24" className="size-4 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
            Payments are verified on our server with a signed receipt.
          </p>
        </Card>
      </div>
    </div>
  );
}
