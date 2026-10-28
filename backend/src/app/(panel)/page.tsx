import { Formatter } from "@edutech/shared/format";
import type { TeacherDashboard } from "@edutech/shared/types";
import { Button, Card, CardBody, CardHeader, EmptyState, PageHeader, ProgressBar, StatCard, StatusBadge, Table, Td } from "@edutech/shared/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { RevenueChart } from "@/components/RevenueChart";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const api = await portal.api();
  const [user, { data: dash }, bookings] = await Promise.all([
    portal.requireUser("/"),
    api.dashboard.summary<TeacherDashboard>(),
    api.bookings.list({ per_page: 6 }),
  ]);
  const s = dash.stats;
  const fill = Formatter.percent(s.seats_booked, s.seats_total);

  return (
    <>
      <PageHeader title={`Welcome back, ${user.name.split(" ")[0]}`} description="Here is what is happening with your courses." action={<Button href="/courses/new">+ New course</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue this month" value={Formatter.amount(s.revenue_month)} hint={`${Formatter.amount(s.revenue_total)} all time`} />
        <StatCard label="Students" value={s.students} hint="Active & completed enrollments" />
        <StatCard label="Courses" value={s.courses_total} hint={`${s.courses_published} published · ${s.courses_draft} draft`} />
        <StatCard label="Pending payments" value={s.pending_bookings} hint="Seats held, awaiting payment" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Paid revenue" description="Last 6 months" />
          <CardBody className="pt-10"><RevenueChart data={dash.revenue_by_month} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Seat occupancy" description="Upcoming & ongoing batches" />
          <CardBody>
            <p className="text-3xl font-bold text-ink">{fill}%</p>
            <p className="mt-1 text-sm text-muted">{s.seats_booked} of {s.seats_total} seats booked</p>
            <ProgressBar value={fill} className="mt-4" />
            <h3 className="mt-8 text-sm font-semibold text-ink">Top courses</h3>
            <ul className="mt-3 space-y-3">
              {dash.top_courses.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 text-sm">
                  <Link href={`/courses/${c.id}`} className="truncate text-ink-soft hover:text-brand-700">{c.title}</Link>
                  <span className="shrink-0 text-muted">{Formatter.plural(c.students_count, "student")}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6 overflow-hidden">
        <CardHeader title="Latest seat bookings" action={<Button href="/bookings" variant="ghost" size="sm">View all →</Button>} />
        {bookings.data.length === 0 ? (
          <div className="p-6"><EmptyState title="No bookings yet" description="Bookings appear here as soon as students reserve a seat." /></div>
        ) : (
          <Table head={["Student", "Course / batch", "Status", "Amount", "When"]}>
            {bookings.data.map((b) => (
              <tr key={b.id}>
                <Td><span className="font-medium text-ink">{b.student?.name}</span><p className="text-xs text-muted">{b.student?.email}</p></Td>
                <Td><span className="text-ink">{b.course?.title}</span><p className="text-xs text-muted">{b.batch?.name}</p></Td>
                <Td><StatusBadge status={b.status} /></Td>
                <Td>{b.order ? Formatter.amount(b.order.total, b.order.currency) : "—"}</Td>
                <Td>{Formatter.dateTime(b.created_at)}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
