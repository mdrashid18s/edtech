"use client";

import { Formatter } from "@edutech/shared/format";
import type { Course, CourseStatus } from "@edutech/shared/types";
import { Card, CardBody, CardHeader, FormMessage, SubmitButton, useForm } from "@edutech/shared/ui";
import { deleteCourseAction, setCourseStatusAction } from "@/app/actions/manage";

export function CourseStatusPanel({ course, hasBatches }: { course: Course; hasBatches: boolean }) {
  const status = useForm(setCourseStatusAction);
  const remove = useForm(deleteCourseAction);

  const next: { to: CourseStatus; label: string; variant: "primary" | "outline" }[] =
    course.status === "published"
      ? [{ to: "draft", label: "Unpublish (back to draft)", variant: "outline" }, { to: "archived", label: "Archive", variant: "outline" }]
      : [{ to: "published", label: "Publish to website", variant: "primary" }, ...(course.status === "draft" ? [{ to: "archived" as const, label: "Archive", variant: "outline" as const }] : [{ to: "draft" as const, label: "Move to draft", variant: "outline" as const }])];

  return (
    <Card>
      <CardHeader title="Visibility" description={`Currently ${Formatter.label(course.status).toLowerCase()}`} />
      <CardBody className="space-y-3">
        <FormMessage state={status.state} />
        {course.status !== "published" && !hasBatches && <p className="text-xs text-amber-700">Add a batch before publishing.</p>}
        {next.map((n) => (
          <form key={n.to} action={status.formAction}>
            <input type="hidden" name="course_id" value={course.id} />
            <input type="hidden" name="status" value={n.to} />
            <SubmitButton variant={n.variant} className="w-full" disabled={n.to === "published" && !hasBatches}>{n.label}</SubmitButton>
          </form>
        ))}

        <div className="border-t border-line pt-4">
          <FormMessage state={remove.state} />
          <form
            action={remove.formAction}
            onSubmit={(e) => {
              if (!confirm("Delete this course? Past orders are kept, but it disappears from the website.")) e.preventDefault();
            }}
          >
            <input type="hidden" name="course_id" value={course.id} />
            <SubmitButton variant="ghost" className="w-full text-red-600 hover:bg-red-50 hover:text-red-700" pendingText="Deleting…">Delete course</SubmitButton>
          </form>
        </div>
      </CardBody>
    </Card>
  );
}
