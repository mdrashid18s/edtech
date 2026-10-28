import { Formatter } from "@edutech/shared/format";
import type { Course } from "@edutech/shared/types";
import { Badge, CourseThumb } from "@edutech/shared/ui";
import Link from "next/link";

export function CourseCard({ course }: { course: Course }) {
  const onSale = course.sale_price !== null && Number(course.sale_price) < Number(course.price);

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex flex-col overflow-hidden rounded-card border border-line bg-white shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <CourseThumb title={course.title} src={course.thumbnail_url} className="transition duration-300 group-hover:scale-[1.03]" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Badge tone="blue" className="bg-white/90 backdrop-blur">{Formatter.label(course.mode)}</Badge>
          {course.is_featured && <Badge tone="orange" className="bg-white/90 backdrop-blur">Featured</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        {course.category && <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{course.category.name}</p>}
        <h3 className="mt-1.5 line-clamp-2 text-base font-semibold leading-snug text-ink group-hover:text-brand-700">{course.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{course.short_description}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span>{Formatter.label(course.level)}</span>
          {course.duration_hours > 0 && <span>{course.duration_hours} hrs</span>}
          {course.next_batch_date && <span>Starts {Formatter.date(course.next_batch_date, { day: "numeric", month: "short" })}</span>}
        </div>

        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            <span className="text-lg font-bold text-ink">{Formatter.money(course.effective_price, course.currency)}</span>
            {onSale && <span className="ml-2 text-sm text-muted line-through">{Formatter.money(course.price, course.currency)}</span>}
          </div>
          {course.teacher && <span className="truncate pl-2 text-xs text-muted">by {course.teacher.name}</span>}
        </div>
      </div>
    </Link>
  );
}
