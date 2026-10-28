import { Formatter } from "@edutech/shared/format";
import { Avatar, Card, EmptyState, PageHeader, Pagination, Table, Td } from "@edutech/shared/ui";
import type { Metadata } from "next";
import { ListFilters } from "@/components/ListFilters";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Students" };

export default async function StudentsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const students = await (await portal.api()).dashboard.students({ search: sp.search?.slice(0, 100), page: Math.max(1, Number(sp.page) || 1), per_page: 20 });

  return (
    <>
      <PageHeader title="Students" description="Everyone enrolled in at least one of your courses." />
      <ListFilters basePath="/students" current={sp} search="Name, email or phone…" />
      {students.data.length === 0 ? (
        <EmptyState title="No students yet" description="Students appear here once they enroll in your courses." />
      ) : (
        <Card className="overflow-hidden">
          <Table head={["Student", "Phone", "Location", "Courses", "Joined"]}>
            {students.data.map((s) => (
              <tr key={s.id}>
                <Td>
                  <div className="flex items-center gap-3">
                    <Avatar name={s.name} src={s.avatar_url} size="sm" />
                    <div><span className="font-medium text-ink">{s.name}</span><p className="text-xs text-muted">{s.email}</p></div>
                  </div>
                </Td>
                <Td>{s.phone ?? "—"}</Td>
                <Td>{[s.profile?.city, s.profile?.state].filter(Boolean).join(", ") || "—"}</Td>
                <Td>{s.enrollments_count ?? 0}</Td>
                <Td>{Formatter.date(s.created_at)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
      <Pagination meta={students.meta} basePath="/students" params={sp} />
    </>
  );
}
