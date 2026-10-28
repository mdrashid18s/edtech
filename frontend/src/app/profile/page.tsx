import { Formatter } from "@edutech/shared/format";
import type { StudentDashboard } from "@edutech/shared/types";
import { Alert, Button, Card, CourseThumb, EmptyState, PageHeader, ProgressBar, StatCard, StatusBadge } from "@edutech/shared/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "My learning" };

export default async function ProfileHome({ searchParams }: { searchParams: Promise<{ enrolled?: string }> }) {
  const api = await portal.api();
  const [{ data: dash }, enrollments, { enrolled }] = await Promise.all([
    api.dashboard.summary<StudentDashboard>(),
    api.enrollments.list({ per_page: 20 }),
    searchParams,
  ]);

  return (
    <>
      <PageHeader title="My learning" description="Your enrolled courses and upcoming batches." />
      {enrolled && <Alert tone="success" className="mb-6">You are enrolled! See your course below.</Alert>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active courses" value={dash.stats.enrollments_active} />
        <StatCard label="Completed" value={dash.stats.enrollments_completed} />
        <StatCard label="Pending payments" value={dash.stats.pending_bookings} hint={dash.stats.pending_bookings ? <Link href="/profile/bookings" className="text-brand-600">Complete now →</Link> : undefined} />
        <StatCard label="Total invested" value={Formatter.amount(dash.stats.total_spent)} />
      </div>

      {dash.upcoming.length > 0 && (
        <Card className="mt-8 p-6">
          <h2 className="font-semibold text-ink">Starting soon</h2>
          <ul className="mt-4 divide-y divide-line">
            {dash.upcoming.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <Link href={`/courses/${u.course.slug}`} className="font-medium text-ink hover:text-brand-700">{u.course.title}</Link>
                <span className="text-muted">{u.batch.name} · {Formatter.date(u.batch.start_date)}{u.batch.schedule && ` · ${u.batch.schedule}`}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <h2 className="mb-4 mt-10 text-lg font-semibold text-ink">Enrolled courses</h2>
      {enrollments.data.length === 0 ? (
        <EmptyState title="No courses yet" description="Book a seat in a batch to start learning." action={<Button href="/courses">Browse courses</Button>} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {enrollments.data.map((e) => (
            <Card key={e.id} className="flex overflow-hidden">
              <div className="hidden w-32 shrink-0 sm:block">
                <CourseThumb title={e.course?.title ?? ""} src={e.course?.thumbnail_url} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/courses/${e.course?.slug}`} className="line-clamp-2 font-semibold text-ink hover:text-brand-700">{e.course?.title}</Link>
                  <StatusBadge status={e.status} />
                </div>
                <p className="mt-1 text-xs text-muted">
                  {e.batch?.name} · starts {Formatter.date(e.batch?.start_date)}
                  {e.course?.teacher && ` · ${e.course.teacher}`}
                </p>
                <div className="mt-auto pt-4">
                  <div className="mb-1 flex justify-between text-xs text-muted"><span>Progress</span><span>{e.progress_percent}%</span></div>
                  <ProgressBar value={e.progress_percent} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
