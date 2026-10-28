import { Formatter } from "@edutech/shared/format";
import { Card, EmptyState, PageHeader, Pagination, StatusBadge, Table, Td } from "@edutech/shared/ui";
import type { Metadata } from "next";
import { ListFilters, pick } from "@/components/ListFilters";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Orders & revenue" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const api = await portal.api();
  const meta = await api.catalog.meta();
  const orders = await api.orders.list({ status: pick(sp.status, meta.order_statuses), page: Math.max(1, Number(sp.page) || 1), per_page: 20 });

  return (
    <>
      <PageHeader title="Orders & revenue" description="All purchases of your courses with tax breakdown." />
      <ListFilters basePath="/orders" statuses={meta.order_statuses} current={sp} />
      {orders.data.length === 0 ? (
        <EmptyState title="No orders match" />
      ) : (
        <Card className="overflow-hidden">
          <Table head={["Order", "Student", "Course", "Subtotal", "GST", "Total", "Status", "Date"]}>
            {orders.data.map((o) => (
              <tr key={o.id}>
                <Td className="font-mono text-xs">{o.order_number}</Td>
                <Td><span className="font-medium text-ink">{o.student?.name}</span><p className="text-xs text-muted">{o.student?.email}</p></Td>
                <Td><span className="text-ink">{o.course?.title}</span><p className="text-xs text-muted">{o.batch?.name}</p></Td>
                <Td>{Formatter.amount(Number(o.subtotal) - Number(o.discount), o.currency)}</Td>
                <Td>{Formatter.amount(o.tax, o.currency)}</Td>
                <Td className="font-semibold text-ink">{Formatter.amount(o.total, o.currency)}</Td>
                <Td><StatusBadge status={o.status} /></Td>
                <Td>{Formatter.dateTime(o.paid_at ?? o.created_at)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
      <Pagination meta={orders.meta} basePath="/orders" params={sp} />
    </>
  );
}
