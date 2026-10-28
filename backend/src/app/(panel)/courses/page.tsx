import { Formatter } from "@edutech/shared/format";
import { Alert, Button, Card, CourseThumb, EmptyState, Input, PageHeader, Pagination, Select, StatusBadge, Table, Td, buttonClass } from "@edutech/shared/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const status = ["draft", "published", "archived"].includes(sp.status ?? "") ? sp.status : undefined;
  const courses = await (await portal.api()).courses.list(
    { search: sp.search?.slice(0, 100), status, page: Math.max(1, Number(sp.page) || 1), per_page: 15 },
    "manage",
  );

  return (
    <>
      <PageHeader title="Courses" description="Create courses, open batches and publish them to the website." action={<Button href="/courses/new">+ New course</Button>} />
      {sp.deleted && <Alert tone="success" className="mb-4">Course deleted.</Alert>}

      <form method="get" className="mb-4 flex flex-wrap gap-2">
        <Input name="search" defaultValue={sp.search} placeholder="Search title…" maxLength={100} className="max-w-xs" aria-label="Search courses" />
        <Select name="status" defaultValue={status ?? ""} className="max-w-44" aria-label="Status">
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </Select>
        <button type="submit" className={buttonClass("outline")}>Filter</button>
      </form>

      {courses.data.length === 0 ? (
        <EmptyState title="No courses found" description="Create your first course to start taking bookings." action={<Button href="/courses/new">Create course</Button>} />
      ) : (
        <Card className="overflow-hidden">
          <Table head={["Course", "Status", "Price", "Batches", "Students", "Revenue", ""]}>
            {courses.data.map((c) => (
              <tr key={c.id}>
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-16 shrink-0 overflow-hidden rounded-lg"><CourseThumb title={c.title} src={c.thumbnail_url} className="[&>span]:text-sm" /></div>
                    <div className="min-w-0">
                      <Link href={`/courses/${c.id}`} className="block max-w-xs truncate font-medium text-ink hover:text-brand-700">{c.title}</Link>
                      <p className="text-xs text-muted">{c.category?.name ?? "Uncategorised"} · {Formatter.label(c.mode)}</p>
                    </div>
                  </div>
                </Td>
                <Td><StatusBadge status={c.status} /></Td>
                <Td>{Formatter.money(c.effective_price, c.currency)}</Td>
                <Td>{c.batches_count ?? 0}</Td>
                <Td>{c.students_count ?? 0}</Td>
                <Td>{Formatter.amount(c.revenue ?? 0, c.currency)}</Td>
                <Td className="text-right"><Button href={`/courses/${c.id}`} variant="ghost" size="sm">Manage</Button></Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
      <Pagination meta={courses.meta} basePath="/courses" params={sp} />
    </>
  );
}
