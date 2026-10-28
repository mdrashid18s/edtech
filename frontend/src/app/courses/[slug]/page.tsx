import { ApiError } from "@edutech/shared/api";
import { Formatter } from "@edutech/shared/format";
import { Avatar, Badge, Card, CourseThumb } from "@edutech/shared/ui";
import { slugSchema } from "@edutech/shared/validation";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BatchPicker } from "@/components/BatchPicker";
import { portal } from "@/lib/portal";

type Props = { params: Promise<{ slug: string }> };

const loadCourse = cache(async (slug: string) => {
  if (!slugSchema.safeParse(slug).success) notFound();
  try {
    return (await (await portal.publicApi()).courses.get(slug)).data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await loadCourse((await params).slug);
  return { title: course.title, description: course.short_description };
}

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;
  const [course, user] = await Promise.all([loadCourse(slug), portal.currentUser()]);
  const onSale = course.sale_price !== null && Number(course.sale_price) < Number(course.price);

  return (
    <>
      <section className="bg-gradient-to-br from-brand-950 via-brand-900 to-violet-900 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_24rem] lg:px-8 lg:py-16">
          <div>
            <div className="flex flex-wrap gap-2">
              {course.category && <Badge tone="blue" className="bg-white/10 text-white ring-white/20">{course.category.name}</Badge>}
              <Badge tone="blue" className="bg-white/10 text-white ring-white/20">{Formatter.label(course.mode)}</Badge>
              <Badge tone="blue" className="bg-white/10 text-white ring-white/20">{Formatter.label(course.level)}</Badge>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-lg text-brand-100">{course.short_description}</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-brand-100">
              {course.duration_hours > 0 && <span>⏱ {course.duration_hours} hours</span>}
              <span>🌐 {course.language}</span>
              {course.students_count !== undefined && <span>👥 {Formatter.plural(course.students_count, "student")} enrolled</span>}
            </div>
            {course.teacher && (
              <div className="mt-6 flex items-center gap-3">
                <Avatar name={course.teacher.name} src={course.teacher.avatar_url} />
                <div>
                  <p className="text-sm font-semibold">{course.teacher.name}</p>
                  {course.teacher.headline && <p className="text-xs text-brand-200">{course.teacher.headline}</p>}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_24rem] lg:px-8">
        <div className="space-y-10 lg:order-1">
          {course.what_you_learn.length > 0 && (
            <Card className="p-6">
              <h2 className="text-xl font-bold text-ink">What you&apos;ll learn</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {course.what_you_learn.map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-ink-soft">
                    <span className="mt-0.5 text-emerald-600">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <section>
            <h2 className="text-xl font-bold text-ink">About this course</h2>
            {/* Plain text from the API; React escapes it — never rendered as HTML. */}
            <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-soft">{course.description}</p>
          </section>

          {course.requirements.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-ink">Requirements</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink-soft">
                {course.requirements.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </section>
          )}

          {course.teacher?.bio && (
            <section>
              <h2 className="text-xl font-bold text-ink">Your mentor</h2>
              <Card className="mt-3 flex gap-4 p-5">
                <Avatar name={course.teacher.name} src={course.teacher.avatar_url} size="lg" />
                <div>
                  <p className="font-semibold text-ink">{course.teacher.name}</p>
                  {course.teacher.headline && <p className="text-sm text-muted">{course.teacher.headline}</p>}
                  <p className="mt-2 text-sm text-ink-soft">{course.teacher.bio}</p>
                </div>
              </Card>
            </section>
          )}
        </div>

        <aside className="lg:order-2 lg:-mt-48">
          <Card className="overflow-hidden lg:sticky lg:top-24">
            <div className="aspect-[16/9]">
              <CourseThumb title={course.title} src={course.thumbnail_url} />
            </div>
            <div className="p-6">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-ink">{Formatter.money(course.effective_price, course.currency)}</span>
                {onSale && <span className="text-base text-muted line-through">{Formatter.money(course.price, course.currency)}</span>}
              </div>
              {Number(course.pricing.tax) > 0 && (
                <p className="mt-1 text-xs text-muted">+ {Formatter.amount(course.pricing.tax, course.currency)} GST · Total {Formatter.amount(course.pricing.total, course.currency)}</p>
              )}

              <h2 className="mt-6 text-sm font-semibold uppercase tracking-wide text-muted">Choose a batch</h2>
              <BatchPicker batches={course.batches ?? []} courseSlug={course.slug} signedIn={Boolean(user)} />
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}
