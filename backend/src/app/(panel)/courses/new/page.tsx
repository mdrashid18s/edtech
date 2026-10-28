import { Card, CardBody, PageHeader } from "@edutech/shared/ui";
import type { Metadata } from "next";
import { CourseForm } from "@/components/CourseForm";
import { portal } from "@/lib/portal";

export const metadata: Metadata = { title: "New course" };

export default async function NewCoursePage() {
  const api = await portal.api();
  const [categories, meta] = await Promise.all([api.catalog.categories(), api.catalog.meta()]);

  return (
    <div className="max-w-4xl">
      <PageHeader title="New course" description="Courses start as drafts. Add a batch, then publish." />
      <Card><CardBody><CourseForm categories={categories.data} meta={meta} /></CardBody></Card>
    </div>
  );
}
