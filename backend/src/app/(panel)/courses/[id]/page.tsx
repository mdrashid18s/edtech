import { ApiError } from "@edutech/shared/api";
import { Alert, Card, CardBody, CardHeader, PageHeader, StatusBadge } from "@edutech/shared/ui";
import { uuidSchema } from "@edutech/shared/validation";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BatchManager } from "@/components/BatchManager";
import { CourseForm } from "@/components/CourseForm";
import { CourseStatusPanel } from "@/components/CourseStatusPanel";
import { ThumbnailForm } from "@/components/ThumbnailForm";
import { portal, siteUrl } from "@/lib/portal";

export const metadata: Metadata = { title: "Manage course" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> };

export default async function CoursePage({ params, searchParams }: Props) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();
  const api = await portal.api();

  let course;
  try {
    course = (await api.courses.get(id, "manage")).data;
  } catch (error) {
    // Another teacher's course (403) looks exactly like a missing one.
    if (error instanceof ApiError && (error.status === 403 || error.status === 404)) notFound();
    throw error;
  }

  const [categories, meta, batches, { created }] = await Promise.all([api.catalog.categories(), api.catalog.meta(), api.courses.batches(id), searchParams]);

  return (
    <>
      <PageHeader
        title={course.title}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={course.status} />
            {course.status === "published" && (
              <a href={`${siteUrl}/courses/${course.slug}`} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-600 hover:text-brand-700">View on website ↗</a>
            )}
          </span>
        }
      />
      {created && <Alert tone="success" className="mb-6">Course created as a draft. Add at least one batch, then publish it.</Alert>}

      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Batches & seats" description="Each batch has its own schedule and seat limit." />
            <CardBody><BatchManager courseId={course.id} batches={batches.data} meta={meta} mode={course.mode} /></CardBody>
          </Card>
          <Card>
            <CardHeader title="Course details" />
            <CardBody><CourseForm course={course} categories={categories.data} meta={meta} /></CardBody>
          </Card>
        </div>
        <div className="space-y-6">
          <CourseStatusPanel course={course} hasBatches={batches.data.length > 0} />
          <Card>
            <CardHeader title="Thumbnail" />
            <CardBody><ThumbnailForm course={course} /></CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}
