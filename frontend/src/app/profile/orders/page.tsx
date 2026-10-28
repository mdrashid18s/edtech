import { Formatter } from "@edutech/shared/format";
import { Button, Card, EmptyState, PageHeader, Pagination, StatusBadge, Table, Td } from "@edutech/shared/ui";
import type { Metadata } from "next";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Orders & payments" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const orders = await (await portal.api()).orders.list({ page, per_page: 15 });

  return (
    <>
      <PageHeader title="Orders & payments" description="Every purchase with its tax breakdown." />
      {orders.data.length === 0 ? (
        <EmptyState title="No orders yet" action={<Button href="/courses">Browse courses</Button>} />
      ) : (
        <Card className="overflow-hidden">
          <Table head={["Order", "Course", "Amount", "Status", "Date", ""]}>
            {orders.data.map((o) => (
              <tr key={o.id}>
                <Td className="font-mono text-xs">{o.order_number}</Td>
                <Td>
                  <span className="font-medium text-ink">{o.course?.title}</span>
                  <p className="text-xs text-muted">{o.batch?.name}</p>
                </Td>
                <Td>
                  <span className="font-semibold text-ink">{Formatter.amount(o.total, o.currency)}</span>
                  <p className="text-xs text-muted">incl. {Formatter.amount(o.tax, o.currency)} GST</p>
                </Td>
                <Td><StatusBadge status={o.status} /></Td>
                <Td>{Formatter.dateTime(o.paid_at ?? o.created_at)}</Td>
                <Td className="text-right">
                  {(o.status === "pending" || o.status === "failed") && o.booking?.status === "held" && (
                    <Button href={`/checkout/${o.id}`} size="sm">Complete payment</Button>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
      <Pagination meta={orders.meta} basePath="/profile/orders" params={sp} />
    </>
  );
}
