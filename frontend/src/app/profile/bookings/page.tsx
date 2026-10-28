import { Formatter } from "@edutech/shared/format";
import { Button, Card, EmptyState, PageHeader, Pagination, StatusBadge, Table, Td } from "@edutech/shared/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { CancelBookingButton } from "@/components/CancelBookingButton";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Seat bookings" };

export default async function BookingsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const bookings = await (await portal.api()).bookings.list({ page, per_page: 15 });

  return (
    <>
      <PageHeader title="Seat bookings" description="Seats you have reserved. Unpaid holds are released automatically when they expire." />
      {bookings.data.length === 0 ? (
        <EmptyState title="No bookings yet" action={<Button href="/courses">Find a course</Button>} />
      ) : (
        <Card className="overflow-hidden">
          <Table head={["Course", "Batch", "Status", "Booked on", ""]}>
            {bookings.data.map((b) => (
              <tr key={b.id}>
                <Td>
                  <Link href={`/courses/${b.course?.slug}`} className="font-medium text-ink hover:text-brand-700">{b.course?.title}</Link>
                  <p className="text-xs text-muted">{b.reference}</p>
                </Td>
                <Td>
                  {b.batch?.name}
                  <p className="text-xs text-muted">{Formatter.date(b.batch?.start_date)}</p>
                </Td>
                <Td>
                  <StatusBadge status={b.status} />
                  {b.status === "held" && b.expires_at && <p className="mt-1 text-xs text-muted">until {Formatter.dateTime(b.expires_at)}</p>}
                </Td>
                <Td>{Formatter.dateTime(b.created_at)}</Td>
                <Td className="text-right">
                  {b.status === "held" && b.order && (
                    <div className="flex justify-end gap-2">
                      <Button href={`/checkout/${b.order.id}`} size="sm">Pay {Formatter.amount(b.order.total, b.order.currency)}</Button>
                      <CancelBookingButton bookingId={b.id} />
                    </div>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
      <Pagination meta={bookings.meta} basePath="/profile/bookings" params={sp} />
    </>
  );
}
