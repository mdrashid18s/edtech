import { Formatter } from "@edutech/shared/format";
import { Card, EmptyState, PageHeader, Pagination, StatusBadge, Table, Td } from "@edutech/shared/ui";
import type { Metadata } from "next";
import { EnrollmentProgressForm } from "@/components/EnrollmentProgressForm";
import { ListFilters, pick } from "@/components/ListFilters";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Enrollments" };

export default async function EnrollmentsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const api = await portal.api();
  const meta = await api.catalog.meta();
  const enrollments = await api.enrollments.list({ status: pick(sp.status, meta.enrollment_statuses), page: Math.max(1, Number(sp.page) || 1), per_page: 20 });

  return (
    <>
      <PageHeader title="Enrollments" description="Students enrolled in your batches. Update progress or mark a course complete." />
      <ListFilters basePath="/enrollments" statuses={meta.enrollment_statuses} current={sp} />
      {enrollments.data.length === 0 ? (
        <EmptyState title="No enrollments yet" />
      ) : (
        <Card className="overflow-hidden">
          <Table head={["Student", "Course / batch", "Status", "Enrolled", "Progress"]}>
            {enrollments.data.map((e) => (
              <tr key={e.id}>
                <Td><span className="font-medium text-ink">{e.student?.name}</span><p className="text-xs text-muted">{e.student?.email}</p></Td>
                <Td><span className="text-ink">{e.course?.title}</span><p className="text-xs text-muted">{e.batch?.name}</p></Td>
                <Td><StatusBadge status={e.status} /></Td>
                <Td>{Formatter.date(e.enrolled_at)}</Td>
                <Td>{e.status === "cancelled" ? "—" : <EnrollmentProgressForm enrollment={e} />}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
      <Pagination meta={enrollments.meta} basePath="/enrollments" params={sp} />
    </>
  );
}
