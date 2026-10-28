import { Formatter } from "@edutech/shared/format";
import { Card, EmptyState, PageHeader, Pagination, StatusBadge, Table, Td } from "@edutech/shared/ui";
import type { Metadata } from "next";
import { CancelBookingForm } from "@/components/CancelBookingForm";
import { ListFilters, pick } from "@/components/ListFilters";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Seat bookings" };

export default async function BookingsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const api = await portal.api();
  const meta = await api.catalog.meta();
  const bookings = await api.bookings.list({ status: pick(sp.status, meta.booking_statuses), page: Math.max(1, Number(sp.page) || 1), per_page: 20 });

  return (
    <>
      <PageHeader title="Seat bookings" description="Every seat reserved in your batches. Held seats are released automatically if unpaid." />
      <ListFilters basePath="/bookings" statuses={meta.booking_statuses} current={sp} />
      {bookings.data.length === 0 ? (
        <EmptyState title="No bookings match" />
      ) : (
        <Card className="overflow-hidden">
          <Table head={["Reference", "Student", "Course / batch", "Status", "Order", "Booked", ""]}>
            {bookings.data.map((b) => (
              <tr key={b.id}>
                <Td className="font-mono text-xs">{b.reference}</Td>
                <Td><span className="font-medium text-ink">{b.student?.name}</span><p className="text-xs text-muted">{b.student?.email}</p></Td>
                <Td><span className="text-ink">{b.course?.title}</span><p className="text-xs text-muted">{b.batch?.name} · {Formatter.date(b.batch?.start_date)}</p></Td>
                <Td>
                  <StatusBadge status={b.status} />
                  {b.cancel_reason && <p className="mt-1 max-w-48 truncate text-xs text-muted" title={b.cancel_reason}>{b.cancel_reason}</p>}
                </Td>
                <Td>{b.order ? <><span>{Formatter.amount(b.order.total, b.order.currency)}</span><p className="text-xs text-muted">{Formatter.label(b.order.status)}</p></> : "—"}</Td>
                <Td>{Formatter.dateTime(b.created_at)}</Td>
                <Td className="text-right">{(b.status === "held" || b.status === "confirmed") && <CancelBookingForm bookingId={b.id} paid={b.status === "confirmed"} />}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
      <Pagination meta={bookings.meta} basePath="/bookings" params={sp} />
    </>
  );
}
